const formContato = document.getElementById("formContato");
if (formContato) {
    formContato.addEventListener("submit", async event => {
        event.preventDefault();
        const mensagem = document.getElementById("mensagemPagina");
        const botao = formContato.querySelector('button[type="submit"]');
        const dados = {
            nome: document.getElementById("nomeContato").value.trim(),
            email: document.getElementById("emailContato").value.trim(),
            assunto: document.getElementById("assuntoContato").value.trim(),
            mensagem: document.getElementById("textoContato").value.trim()
        };
        mensagem.textContent = "Enviando mensagem...";
        mensagem.className = "mensagem-pagina";
        botao.disabled = true;
        try {
            const resposta = await fetch("/api/contatos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dados)
            });
            const resultado = await resposta.json();
            if (!resposta.ok) throw new Error(resultado.mensagem || "Não foi possível enviar.");
            formContato.reset();
            mensagem.textContent = resultado.mensagem;
            mensagem.classList.add("sucesso");
        } catch (erro) {
            mensagem.textContent = erro.message || "Erro ao enviar mensagem.";
            mensagem.classList.add("erro");
        } finally {
            botao.disabled = false;
        }
    });
}
