function toggleSenha(idCampo, botao) {
    const campo = document.getElementById(idCampo);
    if (!campo || !botao) return;
    campo.type = campo.type === "password" ? "text" : "password";
    botao.textContent = campo.type === "password" ? "Ver" : "Ocultar";
}

const formulario = document.getElementById("formCadastro");
if (formulario) {
    formulario.addEventListener("submit", async event => {
        event.preventDefault();
        const mensagem = document.getElementById("mensagem");
        const botao = formulario.querySelector('button[type="submit"]');
        const senha = document.getElementById("senha").value;
        const confirmar = document.getElementById("confirmarSenha").value;
        const dados = {
            nome: document.getElementById("nome").value.trim(),
            email: document.getElementById("email").value.trim(),
            telefone: document.getElementById("telefone").value.trim(),
            senha
        };

        mensagem.className = "mensagem";
        if (dados.nome.length < 3) {
            mensagem.textContent = "Informe um nome com pelo menos 3 caracteres.";
            mensagem.classList.add("erro"); return;
        }
        if (senha.length < 8 || senha.length > 72) {
            mensagem.textContent = "A senha deve ter entre 8 e 72 caracteres.";
            mensagem.classList.add("erro"); return;
        }
        if (senha !== confirmar) {
            mensagem.textContent = "As senhas não coincidem.";
            mensagem.classList.add("erro"); return;
        }

        botao.disabled = true;
        mensagem.textContent = "Criando sua conta...";
        try {
            const resposta = await fetch("/api/cadastro", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dados)
            });
            const resultado = await resposta.json();
            if (!resposta.ok) throw new Error(resultado.mensagem || "Não foi possível cadastrar.");
            formulario.reset();
            mensagem.textContent = resultado.mensagem;
            mensagem.classList.add("sucesso");
            setTimeout(() => window.location.href = "login.html", 900);
        } catch (erro) {
            mensagem.textContent = erro.message || "Erro ao realizar cadastro.";
            mensagem.classList.add("erro");
        } finally { botao.disabled = false; }
    });
}
