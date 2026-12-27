export interface ExportPngOptions {
  svgElement: SVGSVGElement;
  filename: string;
  title: string;
  subtitle: string;
  isDark?: boolean;
}

/**
 * Mengonversi SVG peta menjadi file PNG beresolusi 2× dengan judul dan atribusi sumber.
 */
export async function exportMapToPng({
  svgElement,
  filename,
  title,
  subtitle,
  isDark = false,
}: ExportPngOptions): Promise<void> {
  const viewBox = svgElement.viewBox.baseVal;
  const svgWidth = viewBox.width > 0 ? viewBox.width : 960;
  const svgHeight = viewBox.height > 0 ? viewBox.height : 400;

  const headerHeight = 64;
  const footerHeight = 36;
  const scale = 2;

  const clonedSvg = svgElement.cloneNode(true) as SVGSVGElement;
  clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clonedSvg.setAttribute('width', String(svgWidth));
  clonedSvg.setAttribute('height', String(svgHeight));

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clonedSvg);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve(img);
      };
      img.onerror = () => {
        reject(new Error('Gagal merender gambar SVG ke PNG.'));
      };
      img.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = svgWidth * scale;
    canvas.height = (svgHeight + headerHeight + footerHeight) * scale;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context tidak tersedia.');
    }

    ctx.scale(scale, scale);

    // Latar belakang
    ctx.fillStyle = isDark ? '#0f172a' : '#f8fafc';
    ctx.fillRect(0, 0, svgWidth, svgHeight + headerHeight + footerHeight);

    // Judul
    ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
    ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(title, 24, 34);

    // Subjudul
    ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
    ctx.font = '13px system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitle, 24, 54);

    // Gambar peta
    ctx.drawImage(image, 0, headerHeight, svgWidth, svgHeight);

    // Footer atribusi
    ctx.fillStyle = isDark ? '#64748b' : '#64748b';
    ctx.font = '11px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      'JejakNusa · Sumber: Badan Pusat Statistik (BPS) & BIG/Kemendagri',
      24,
      headerHeight + svgHeight + 22,
    );

    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
