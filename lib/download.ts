type Source = { path: string; content: string };

export async function createArchive(files: Source[]) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const file of files) zip.file(file.path, file.content);
  return zip;
}

export async function downloadFiles(files: Source[], name: string) {
  const zip = await createArchive(files);
  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
