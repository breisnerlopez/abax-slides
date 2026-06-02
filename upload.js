const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');

// Función para convertir ArrayBuffer a base64url
function bufferToBase64url(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return Buffer.from(binary, 'binary')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

// Función para encriptar datos con AES-GCM
async function encryptData(data, key, iv) {
  const algorithm = 'aes-256-gcm';
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([encrypted, authTag]);
}

// Función principal
async function uploadToFerrishare() {
  const filePath = path.join(__dirname, 'test-results-final.zip');
  const fileData = fs.readFileSync(filePath);
  const fileName = Buffer.from('test-results-final.zip');

  // Generar clave y IVs
  const key = crypto.randomBytes(32);
  const ivFile = crypto.randomBytes(12);
  ivFile[0] = 0; // Primer byte en 0 como en el código original
  const ivFileName = crypto.randomBytes(12);
  ivFileName[0] = 0; // Primer byte en 0

  // Encriptar nombre del archivo
  const encryptedFileName = await encryptData(fileName, key, ivFileName);

  // Encriptar datos del archivo
  const encryptedFileData = await encryptData(fileData, key, ivFile);

  // Convertir clave a base64url
  const keyBase64url = bufferToBase64url(key);

  // Preparar FormData
  const boundary = '----FormBoundary' + crypto.randomBytes(16).toString('hex');
  
  let body = '';
  
  // e_filedata
  body += `--${boundary}\r\n`;
  body += `Content-Disposition: form-data; name="e_filedata"; filename="encrypted_file"\r\n`;
  body += `Content-Type: application/octet-stream\r\n\r\n`;
  
  // e_filename
  body += `--${boundary}\r\n`;
  body += `Content-Disposition: form-data; name="e_filename"; filename="encrypted_name"\r\n`;
  body += `Content-Type: application/octet-stream\r\n\r\n`;
  
  // iv_fd
  body += `--${boundary}\r\n`;
  body += `Content-Disposition: form-data; name="iv_fd"; filename="iv_file"\r\n`;
  body += `Content-Type: application/octet-stream\r\n\r\n`;
  
  // iv_fn
  body += `--${boundary}\r\n`;
  body += `Content-Disposition: form-data; name="iv_fn"; filename="iv_name"\r\n`;
  body += `Content-Type: application/octet-stream\r\n\r\n`;
  
  // duration
  body += `--${boundary}\r\n`;
  body += `Content-Disposition: form-data; name="duration"\r\n\r\n`;
  body += `week\r\n`;
  
  body += `--${boundary}--\r\n`;

  // Crear el body completo con los buffers binarios
  const bodyParts = [];
  
  // e_filedata
  bodyParts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="e_filedata"; filename="encrypted_file"\r\nContent-Type: application/octet-stream\r\n\r\n`));
  bodyParts.push(encryptedFileData);
  bodyParts.push(Buffer.from('\r\n'));
  
  // e_filename
  bodyParts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="e_filename"; filename="encrypted_name"\r\nContent-Type: application/octet-stream\r\n\r\n`));
  bodyParts.push(encryptedFileName);
  bodyParts.push(Buffer.from('\r\n'));
  
  // iv_fd
  bodyParts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="iv_fd"; filename="iv_file"\r\nContent-Type: application/octet-stream\r\n\r\n`));
  bodyParts.push(ivFile);
  bodyParts.push(Buffer.from('\r\n'));
  
  // iv_fn
  bodyParts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="iv_fn"; filename="iv_name"\r\nContent-Type: application/octet-stream\r\n\r\n`));
  bodyParts.push(ivFileName);
  bodyParts.push(Buffer.from('\r\n'));
  
  // duration
  bodyParts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="duration"\r\n\r\nweek\r\n`));
  
  // Cerrar
  bodyParts.push(Buffer.from(`--${boundary}--\r\n`));

  const finalBody = Buffer.concat(bodyParts);

  // Configurar opciones de la petición
  const options = {
    hostname: 'archivos.lopezb.re',
    port: 443,
    path: '/upload_endpoint',
    method: 'POST',
    headers: {
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
      'Content-Length': finalBody.length
    }
  };

  // Realizar la petición
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        if (res.statusCode === 201) {
          const response = JSON.parse(data);
          const downloadUrl = `https://archivos.lopezb.re/file?hash=${response.efd_sha256sum}#key=${keyBase64url}`;
          const adminUrl = `https://archivos.lopezb.re/file?hash=${response.efd_sha256sum}&admin=${response.admin_key}#key=${keyBase64url}`;
          
          console.log('✅ Archivo subido exitosamente!');
          console.log('');
          console.log('📎 Link de descarga pública:');
          console.log(downloadUrl);
          console.log('');
          console.log('🔑 Link de administración:');
          console.log(adminUrl);
          
          resolve({ downloadUrl, adminUrl });
        } else {
          console.error('❌ Error al subir el archivo:', res.statusCode, data);
          reject(new Error(`Upload failed: ${res.statusCode}`));
        }
      });
    });

    req.on('error', (error) => {
      console.error('❌ Error de conexión:', error.message);
      reject(error);
    });

    req.write(finalBody);
    req.end();
  });
}

// Ejecutar
uploadToFerrishare().catch(console.error);
