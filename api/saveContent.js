export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Método não permitido' });
    }

    const { content } = req.body;
    if (!content) {
        return res.status(400).json({ error: 'Conteúdo não fornecido' });
    }

    const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
    const REPO = 'isadoraguardia-web/smiller-admin';

    if (!GITHUB_TOKEN) {
        return res.status(500).json({ error: 'Token do GitHub não configurado' });
    }

    try {
        // 1. Get current file SHA
        const getResponse = await fetch(
            `https://api.github.com/repos/${REPO}/contents/content.json`,
            {
                headers: {
                    'Authorization': `token ${GITHUB_TOKEN}`,
                    'Accept': 'application/vnd.github.v3+json'
                }
            }
        );

        let sha = null;
        if (getResponse.ok) {
            const data = await getResponse.json();
            sha = data.sha;
        }

        // 2. Upload new content
        const contentBase64 = Buffer.from(JSON.stringify(content, null, 2)).toString('base64');
        
        const putResponse = await fetch(
            `https://api.github.com/repos/${REPO}/contents/content.json`,
            {
                method: 'PUT',
                headers: {
                    'Authorization': `token ${GITHUB_TOKEN}`,
                    'Accept': 'application/vnd.github.v3+json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: `Update: Content saved at ${new Date().toISOString()}`,
                    content: contentBase64,
                    sha: sha
                })
            }
        );

        if (putResponse.ok) {
            return res.status(200).json({ success: true, message: 'Conteúdo salvo com sucesso' });
        } else {
            const error = await putResponse.json();
            return res.status(400).json({ error: error.message });
        }
    } catch (error) {
        console.error('Erro:', error);
        return res.status(500).json({ error: error.message });
    }
}
