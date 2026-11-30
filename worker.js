const ALLOWED_ORIGINS = [
    'https://renggli.dev',
    'https://www.renggli.dev',
    // Uncomment the lines below if you are testing locally:
    // 'http://localhost:5500',
    // 'http://127.0.0.1:5500',
];

const MAX_FILES = 10;
const MAX_TOTAL_SIZE = 19 * 1024 * 1024; // 19 MB total
const ALLOWED_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/heic',
    'image/heif',
    'application/pdf',
]);
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp|gif|heic|heif|pdf)$/i;

function getCorsHeaders(request) {
    const origin = request.headers.get('Origin');
    const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];

    return {
        'Access-Control-Allow-Origin': allowedOrigin,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
    };
}

export default {
    async fetch(request, env) {
        const corsHeaders = getCorsHeaders(request);

        if (request.method === 'OPTIONS') {
            return new Response(null, { headers: corsHeaders });
        }

        if (request.method !== 'POST') {
            return new Response('Method not allowed', { status: 405, headers: corsHeaders });
        }

        try {
            const formData = await request.formData();

            // Honeypot check
            if (formData.get('botcheck')) {
                return Response.json({ success: true }, { headers: corsHeaders });
            }

            const name = (formData.get('name') || 'Anonyme').toString().trim().slice(0, 100);
            const message = (formData.get('message') || '').toString().trim().slice(0, 2000);
            const files = formData
                .getAll('files')
                .filter((f) => f && typeof f === 'object' && f.size > 0);

            if (!message) {
                return Response.json({ error: 'Message vide.' }, { status: 400, headers: corsHeaders });
            }

            if (files.length > MAX_FILES) {
                return Response.json(
                    { error: `Maximum ${MAX_FILES} fichiers autorisés.` },
                    { status: 400, headers: corsHeaders }
                );
            }

            const discordForm = new FormData();
            discordForm.append(
                'payload_json',
                JSON.stringify({
                    embeds: [
                        {
                            title: `📬 Nouveau message de ${name}`,
                            description: message,
                            color: 0xf43f5e,
                            timestamp: new Date().toISOString(),
                        },
                    ],
                })
            );

            let totalSize = 0;
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const validType = ALLOWED_TYPES.has(file.type) || ALLOWED_EXTENSIONS.test(file.name);

                if (!validType) {
                    return Response.json(
                        { error: `Format non autorisé : ${file.name}` },
                        { status: 415, headers: corsHeaders }
                    );
                }

                totalSize += file.size;
                if (totalSize > MAX_TOTAL_SIZE) {
                    return Response.json(
                        { error: 'Taille totale trop volumineuse (max 19 Mo).' },
                        { status: 413, headers: corsHeaders }
                    );
                }

                discordForm.append(`files[${i}]`, file, file.name);
            }

            const discordRes = await fetch(env.DISCORD_WEBHOOK_URL, {
                method: 'POST',
                body: discordForm,
            });

            if (!discordRes.ok) {
                throw new Error(`Discord error: ${discordRes.status}`);
            }

            return Response.json({ success: true }, { headers: corsHeaders });
        } catch {
            return Response.json({ error: "Erreur lors de l'envoi." }, { status: 500, headers: corsHeaders });
        }
    },
};