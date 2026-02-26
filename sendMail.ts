import nodemailer from 'nodemailer';
import { google } from 'googleapis';
import dotenv from 'dotenv';

// .env dosyasındaki değişkenleri yükler
dotenv.config();

const CLIENT_ID = process.env.CLIENT_ID as string;
const CLIENT_SECRET = process.env.CLIENT_SECRET as string;
const REFRESH_TOKEN = process.env.REFRESH_TOKEN as string;
const USER_EMAIL = process.env.USER_EMAIL as string;
// Playground veya uygulamanızın yönlendirme URI'si
const REDIRECT_URI = 'https://developers.google.com/oauthplayground';

const oAuth2Client = new google.auth.OAuth2(
    CLIENT_ID,
    CLIENT_SECRET,
    REDIRECT_URI
);

oAuth2Client.setCredentials({ refresh_token: REFRESH_TOKEN });

/**
 * Google Mail API kullanarak mail gönderir.
 * Bu fonksiyonu kendi TSX (Next.js/Node.js) projenize kopyalayabilirsiniz.
 * 
 * @param to Alıcının e-posta adresi veya adresleri (Dizi veya virgülle ayrılmış metin)
 * @param subject Mail konusu
 * @param text Mail içeriği (Düz metin)
 * @param html Mail içeriği (HTML opsiyonel)
 */
export async function sendMail(to: string | string[], subject: string, text: string, html?: string) {
    try {
        const accessToken = await oAuth2Client.getAccessToken();

        const transport = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                type: 'OAuth2',
                user: USER_EMAIL,
                clientId: CLIENT_ID,
                clientSecret: CLIENT_SECRET,
                refreshToken: REFRESH_TOKEN,
                accessToken: accessToken.token as string,
            },
        });

        const mailOptions = {
            from: `Gönderici Adı <${USER_EMAIL}>`,
            to,
            subject,
            text,
            html: html || `<p>${text}</p>`,
        };

        const result = await transport.sendMail(mailOptions);
        console.log('✅ Mail başarıyla gönderildi!', result.messageId);
        return result;
    } catch (error) {
        console.error('❌ Mail gönderim hatası:', error);
        throw error;
    }
}

// TEST KISMI
// Sadece bu dosya doğrudan çalıştırıldığında test kodları çalışır.
if (require.main === module) {
    (async () => {
        console.log("Test maili gönderiliyor...");

        // Test etmek için gidecek adresleri buraya yazın. (Dizi olarak veya virgülle ayrılmış string olarak verebilirsiniz)
        const TEST_ALICI = process.env.USER_EMAIL as string; // Kendinize göndermek için

        // Birden fazla kişiye göndermek için şu iki yöntemden birini seçebilirsiniz:
        // Yöntem 1 (Dizi): const ALICILAR = [TEST_ALICI, 'baska1@gmail.com', 'baska2@gmail.com'];
        // Yöntem 2 (String): const ALICILAR = 'baska1@gmail.com, baska2@gmail.com';

        // Uygularken:
        const ALICILAR = [TEST_ALICI]; // Şimdilik sadece size gönderiyor. Buraya virgülle ekstra mailler ekleyebilirsiniz.

        try {
            await sendMail(
                ALICILAR,
                'Google API ile Çoklu Test Maili',
                'Merhaba, bu mail Google Mail API ve Nodemailer kullanılarak birden fazla kişiye başarıyla gönderilmiştir.'
            );
        } catch (err) {
            console.error("Test başarısız!");
        }
    })();
}
