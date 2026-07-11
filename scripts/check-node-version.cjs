const major = Number(process.versions.node.split(".")[0]);

if (Number.isNaN(major) || major < 22) {
  console.error("");
  console.error("SST Hub requer Node.js 22 LTS ou superior.");
  console.error(`Versao atual detectada: ${process.version}`);
  console.error("No Windows, instale Node.js 22 LTS em https://nodejs.org/ ou use nvm-windows.");
  console.error("");
  process.exit(1);
}

