import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { Readable } from "node:stream";
import { s3Client } from "../lib/cloudflare";

export const saveAvatar = async (buffer: Buffer, originalName: string, mimetype: string): Promise<string> => {
    // Cria um nome único para o arquivo para evitar sobrescrever imagens de outros usuários
    const extension = originalName.split('.').pop();
    const uniqueFilename = `avatars/${crypto.randomUUID()}.${extension}`;

    // Converte o Buffer do Multer em um Stream para o Upload
    const stream = Readable.from(buffer);

    const upload = new Upload({
        client: s3Client,
        params: {
            Bucket: process.env.CLOUDFLARE_BUCKET,
            Key: uniqueFilename,
            Body: stream,
            ContentType: mimetype,
        },
    });

    await upload.done();

    return uniqueFilename;
};

export const deleteAvatar = async (filename: string): Promise<void> => {
    try {
        const command = new DeleteObjectCommand({
            Bucket: process.env.CLOUDFLARE_BUCKET,
            Key: filename,
        });

        await s3Client.send(command);
    } catch (error) {
        console.error("Erro ao deletar arquivo no R2:", error);
    }
};