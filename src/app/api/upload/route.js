import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

// Configuração do Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json({ error: 'Nenhum ficheiro enviado.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload para o Cloudinary com OTIMIZAÇÃO AUTOMÁTICA
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'panas_produtos', // Organiza as fotos numa pasta no Cloudinary
          transformation: [
            { width: 800, height: 800, crop: 'limit' }, // Redimensiona fotos grandes para no máximo 800px
            { quality: 'auto', fetch_format: 'auto' }     // Converte para formatos leves (WebP) e otimiza a qualidade
          ]
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(buffer);
    });

    // Retorna a URL otimizada da imagem
    return NextResponse.json({ url: result.secure_url });
  } catch (error) {
    console.error('Erro no upload Cloudinary:', error);
    return NextResponse.json({ error: 'Erro ao enviar imagem.' }, { status: 500 });
  }
}