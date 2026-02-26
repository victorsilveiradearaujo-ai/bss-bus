// PASSO 1 - SELEÇÃO DOS ELEMENTOS
// Aqui pegamos os elementos do HTML que vamos usar no chat
const widgetChat = document.getElementById("chatbot-widget"); // o quadrinho do chat
const botaoAbrir = document.getElementById("chatbot-toggle"); // botão pra abrir o chat
const botaoFechar = document.getElementById("chatbot-close"); // botão pra fechar o chat
const formularioChat = document.getElementById("chatbot-form"); // formulário com campo e botão de enviar
const campoEntrada = document.getElementById("chatbot-input"); // campo onde o usuário digita
const areaMensagens = document.getElementById("chatbot-messages"); // área onde as mensagens aparecem

// PASSO 2 - CONTROLE DE ABRIR E FECHAR
// Fazemos o chat abrir quando clicamos no botão de abrir
botaoAbrir.addEventListener("click", () => {
    widgetChat.classList.add("aberto"); // adiciona a classe "aberto" que mostra o chat
});

// Fazemos o chat fechar quando clicamos no botão de fechar
botaoFechar.addEventListener("click", () => {
    widgetChat.classList.remove("aberto"); // remove a classe "aberto" que esconde o chat
});

// PASSO 3 - FUNÇÃO PARA ADICIONAR MENSAGEM
function adicionarMensagem(texto, tipo) {
    // Criamos uma nova "caixinha" de mensagem
    const elementoMensagem = document.createElement("div"); 

    // Adiciona classes pra estilizar a mensagem dependendo se é do usuário, do bot ou do sistema
    elementoMensagem.classList.add("chatbot-message", `chatbot-message-${tipo}`);

    // Coloca o texto dentro da caixinha
    elementoMensagem.textContent = texto;

    // Adiciona a caixinha na área de mensagens do chat
    areaMensagens.appendChild(elementoMensagem);

    // Faz a área de mensagens descer automaticamente pra mostrar a última mensagem
    areaMensagens.scrollTop = areaMensagens.scrollHeight;
}

// PASSO 4 - ENVIO DE MENSAGEM
// Aqui controlamos o envio quando o usuário envia o formulário
formularioChat.addEventListener("submit", async (evento) => {
    evento.preventDefault(); // impede que a página recarregue ao enviar

    // Pega o texto digitado e remove espaços extras
    const mensagemUsuario = campoEntrada.value.trim();

    // Se o campo estiver vazio, não faz nada
    if (!mensagemUsuario) return;

    // Mostra a mensagem do usuário na tela
    adicionarMensagem(mensagemUsuario, "user");

    // Limpa o campo de digitação
    campoEntrada.value = "";

    // Mostra mensagem temporária "Digitando..." enquanto o bot processa
    adicionarMensagem("Digitando...", "system");

    try {
        // Envia a mensagem pro servidor do chatbot
        const respostaServidor = await fetch("https://endolithic-telial-stacie.ngrok-free.dev/chat", {
            method: "POST", // estamos enviando dados
            headers: {
                "Content-Type": "application/json" // formato que o servidor entende
            },
            body: JSON.stringify({ // transforma os dados em JSON
                mensagem: mensagemUsuario
            })
        });

        // Espera e pega a resposta do servidor e transforma em objeto JS
        const dados = await respostaServidor.json();

        // Remove a mensagem "Digitando..." que estava aparecendo
        areaMensagens.lastChild.remove();

        // Mostra a resposta do bot na tela
        adicionarMensagem(dados.resposta, "bot");

    } catch (erro) {
        // Se der erro, remove "Digitando..." e mostra mensagem de erro
        areaMensagens.lastChild.remove();
        adicionarMensagem("Erro ao conectar com o servidor.", "system");
    }
});

