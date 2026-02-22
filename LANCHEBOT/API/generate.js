export default async function handler(req, res) {

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  const { produto, preco, tipo, horario } = req.body;

  const promptTexto = `
Você é especialista em marketing para lanchonetes.

Crie um post persuasivo com urgência e desejo.

Produto: ${produto}
Preço: ${preco}
Tipo: ${tipo}
Válido até: ${horario}

Crie:
1) Versão Feed
2) Versão Story
3) Chamada agressiva
Texto curto e direto.
`;

  try {

    // 1️⃣ Gerar TEXTO
    const respostaTexto = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: promptTexto }],
        temperature: 0.8
      })
    });

    const dataTexto = await respostaTexto.json();
    const textoFinal = dataTexto.choices[0].message.content;

    // 2️⃣ Gerar IMAGEM
    const promptImagem = `
Foto profissional de ${produto}, estilo propaganda de restaurante,
fundo escuro dramático, iluminação cinematográfica,
preço destacado ${preco},
visual chamativo, alta qualidade, formato quadrado.
`;

    const respostaImagem = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-image-1",
        prompt: promptImagem,
        size: "1024x1024"
      })
    });

    const dataImagem = await respostaImagem.json();
    const imagemBase64 = dataImagem.data[0].b64_json;

    res.status(200).json({
      texto: textoFinal,
      imagem: `data:image/png;base64,${imagemBase64}`
    });

  } catch (error) {
    res.status(500).json({ error: "Erro ao gerar conteúdo" });
  }
}