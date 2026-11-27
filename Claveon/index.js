const express = require("express");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const session = require("express-session");

require("dotenv").config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const production = process.env.NODE_ENV === "production";

if (production && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) {
    throw new Error("Defina SESSION_SECRET com pelo menos 32 caracteres no ambiente de produção.");
}

const banco = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "976431",
    database: process.env.DB_NAME || "claveon",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: "utf8mb4"
});

class MySQLSessionStore extends session.Store {
    get(sid, callback) {
        banco.execute("SELECT sess FROM sessions WHERE session_id = ? AND expires > NOW()", [sid])
            .then(([rows]) => callback(null, rows.length ? JSON.parse(rows[0].sess) : null))
            .catch(callback);
    }
    set(sid, sess, callback = () => {}) {
        const expires = sess.cookie && sess.cookie.expires
            ? new Date(sess.cookie.expires)
            : new Date(Date.now() + 24 * 60 * 60 * 1000);
        banco.execute(
            "INSERT INTO sessions (session_id, expires, sess) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE expires = VALUES(expires), sess = VALUES(sess)",
            [sid, expires, JSON.stringify(sess)]
        ).then(() => callback(null)).catch(callback);
    }
    destroy(sid, callback = () => {}) {
        banco.execute("DELETE FROM sessions WHERE session_id = ?", [sid])
            .then(() => callback(null)).catch(callback);
    }
    touch(sid, sess, callback = () => {}) { this.set(sid, sess, callback); }
}
const sessionStore = new MySQLSessionStore();

app.disable("x-powered-by");
if (production) app.set("trust proxy", 1);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use(session({
    name: "claveon.sid",
    secret: process.env.SESSION_SECRET || "chave-local-apenas-desenvolvimento-nao-usar-em-producao",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
        httpOnly: true,
        secure: production,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));
app.use(express.static(__dirname, { extensions: ["html"] }));

function texto(v) { return typeof v === "string" ? v.trim() : ""; }
function idValido(v) { const n = Number(v); return Number.isSafeInteger(n) && n > 0 ? n : null; }
function respostaErro(res, status, mensagem) { return res.status(status).json({ mensagem }); }
async function exigirLogin(req, res, next) {
    try {
        const id = req.session.usuario?.id;
        if (!id) return respostaErro(res, 401, "Faça login para continuar.");
        const [usuarios] = await banco.execute(
            "SELECT id_usuario FROM usuarios WHERE id_usuario = ?",
            [id]
        );
        if (!usuarios.length) {
            return req.session.destroy(() => respostaErro(res, 401, "Sua conta não está mais disponível. Entre novamente."));
        }
        next();
    } catch (erro) {
        tratarErro(res, erro, "Validar autenticação:");
    }
}
function validarEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function validarImagem(valor) {
    if (!valor) return true;
    return valor.length <= 2000 && !/^\s*javascript:/i.test(valor);
}
function dadosUsuario(usuario) {
    return { id: usuario.id_usuario, nome: usuario.nome, email: usuario.email, telefone: usuario.telefone };
}
let colunaSenha;
async function obterColunaSenha() {
    if (colunaSenha) return colunaSenha;
    const [cols] = await banco.query("SHOW COLUMNS FROM usuarios");
    const nomes = cols.map(c => c.Field);
    colunaSenha = nomes.includes("senha_hash") ? "senha_hash" : nomes.includes("senha") ? "senha" : null;
    if (!colunaSenha) throw new Error('A tabela usuarios precisa ter "senha_hash" ou "senha".');
    return colunaSenha;
}
async function usuarioAtual(req) {
    if (!req.session.usuario?.id) return null;
    const [rows] = await banco.execute(
        "SELECT id_usuario, nome, email, telefone FROM usuarios WHERE id_usuario = ?",
        [req.session.usuario.id]
    );
    if (!rows.length) {
        await new Promise(resolve => req.session.destroy(() => resolve()));
        return null;
    }
    return rows[0];
}
async function confirmarSenha(usuarioId, senha) {
    const campo = await obterColunaSenha();
    const [rows] = await banco.execute(`SELECT ${campo} AS hash FROM usuarios WHERE id_usuario = ?`, [usuarioId]);
    if (!rows.length) return false;
    return bcrypt.compare(senha, rows[0].hash);
}
function tratarErro(res, erro, contexto) {
    console.error(contexto, erro.code || "", erro.sqlMessage || erro.message);
    if (erro.code === "ER_DUP_ENTRY") return respostaErro(res, 409, "Já existe um cadastro com esses dados.");
    return respostaErro(res, 500, "Ocorreu um erro interno. Tente novamente.");
}

// Status e sessão
app.get("/api/status-db", async (req, res) => {
    try {
        await banco.query("SELECT 1");
        const tabelas = {};
        for (const tabela of ["usuarios", "instrumentos", "obras", "favoritos", "contatos", "sessions"]) {
            const [rows] = await banco.query("SHOW TABLES LIKE ?", [tabela]);
            tabelas[tabela] = rows.length > 0;
        }
        res.json({ conectado: true, tabelas, estruturaOk: Object.values(tabelas).every(Boolean) });
    } catch (e) { tratarErro(res, e, "Status MySQL:"); }
});
app.get("/api/sessao", async (req, res) => {
    try {
        const usuario = await usuarioAtual(req);
        res.json({ autenticado: !!usuario, usuario: usuario ? dadosUsuario(usuario) : null });
    } catch (e) { tratarErro(res, e, "Consultar sessão:"); }
});

// Cadastro
app.post("/api/cadastro", async (req, res) => {
    try {
        const nome = texto(req.body.nome), email = texto(req.body.email).toLowerCase();
        const telefone = texto(req.body.telefone), senha = typeof req.body.senha === "string" ? req.body.senha : "";
        if (nome.length < 3 || nome.length > 120) return respostaErro(res, 400, "O nome deve ter entre 3 e 120 caracteres.");
        if (!validarEmail(email) || email.length > 180) return respostaErro(res, 400, "Informe um e-mail válido.");
        if (telefone.length < 10 || telefone.length > 30) return respostaErro(res, 400, "Informe um telefone válido.");
        if (senha.length < 8 || senha.length > 72) return respostaErro(res, 400, "A senha deve ter entre 8 e 72 caracteres.");
        const campo = await obterColunaSenha();
        const hash = await bcrypt.hash(senha, 12);
        await banco.execute(
            `INSERT INTO usuarios (nome, email, telefone, ${campo}) VALUES (?, ?, ?, ?)`,
            [nome, email, telefone, hash]
        );
        res.status(201).json({ mensagem: "Cadastro realizado com sucesso. Faça login para continuar." });
    } catch (e) { tratarErro(res, e, "Cadastro:"); }
});

// Login e logout
app.post("/api/login", async (req, res) => {
    try {
        const email = texto(req.body.email).toLowerCase();
        const senha = typeof req.body.senha === "string" ? req.body.senha : "";
        if (!email || !senha) return respostaErro(res, 400, "Informe o e-mail e a senha.");
        const campo = await obterColunaSenha();
        const [rows] = await banco.execute(
            `SELECT id_usuario, nome, email, telefone, ${campo} AS senha_hash FROM usuarios WHERE email = ?`,
            [email]
        );
        if (!rows.length || !(await bcrypt.compare(senha, rows[0].senha_hash))) {
            return respostaErro(res, 401, "E-mail ou senha incorretos.");
        }
        const u = rows[0];
        await new Promise((resolve, reject) => req.session.regenerate(err => err ? reject(err) : resolve()));
        req.session.usuario = { id: u.id_usuario };
        await new Promise((resolve, reject) => req.session.save(err => err ? reject(err) : resolve()));
        res.json({ mensagem: "Login realizado com sucesso!", usuario: dadosUsuario(u) });
    } catch (e) { tratarErro(res, e, "Login:"); }
});
app.post("/api/logout", exigirLogin, async (req, res) => {
    req.session.destroy(err => {
        if (err) return respostaErro(res, 500, "Não foi possível encerrar a sessão.");
        res.clearCookie("claveon.sid", { httpOnly: true, sameSite: "lax", secure: production });
        res.json({ mensagem: "Você saiu da sua conta." });
    });
});

// Perfil: cada pessoa só consulta/edita a própria conta
app.get("/api/conta", exigirLogin, async (req, res) => {
    try {
        const u = await usuarioAtual(req);
        if (!u) return respostaErro(res, 401, "Sessão expirada. Entre novamente.");
        res.json({ usuario: dadosUsuario(u) });
    } catch (e) { tratarErro(res, e, "Consultar conta:"); }
});
app.patch("/api/conta", exigirLogin, async (req, res) => {
    try {
        const u = await usuarioAtual(req);
        if (!u) return respostaErro(res, 401, "Sessão expirada. Entre novamente.");
        const nome = texto(req.body.nome), email = texto(req.body.email).toLowerCase();
        const telefone = texto(req.body.telefone);
        const senhaAtual = typeof req.body.senhaAtual === "string" ? req.body.senhaAtual : "";
        const novaSenha = typeof req.body.novaSenha === "string" ? req.body.novaSenha : "";
        if (nome.length < 3 || nome.length > 120) return respostaErro(res, 400, "O nome deve ter entre 3 e 120 caracteres.");
        if (!validarEmail(email) || email.length > 180) return respostaErro(res, 400, "Informe um e-mail válido.");
        if (telefone.length < 10 || telefone.length > 30) return respostaErro(res, 400, "Informe um telefone válido.");
        if (novaSenha) {
            if (novaSenha.length < 8 || novaSenha.length > 72) return respostaErro(res, 400, "A nova senha deve ter entre 8 e 72 caracteres.");
            if (!senhaAtual || !(await confirmarSenha(u.id_usuario, senhaAtual))) {
                return respostaErro(res, 401, "Informe a senha atual correta para alterá-la.");
            }
        }
        await banco.execute(
            "UPDATE usuarios SET nome = ?, email = ?, telefone = ? WHERE id_usuario = ?",
            [nome, email, telefone, u.id_usuario]
        );
        if (novaSenha) {
            const campo = await obterColunaSenha();
            const hash = await bcrypt.hash(novaSenha, 12);
            await banco.execute(`UPDATE usuarios SET ${campo} = ? WHERE id_usuario = ?`, [hash, u.id_usuario]);
        }
        res.json({ mensagem: "Dados da conta atualizados.", usuario: { id: u.id_usuario, nome, email, telefone } });
    } catch (e) { tratarErro(res, e, "Atualizar conta:"); }
});
app.delete("/api/conta", exigirLogin, async (req, res) => {
    const senha = typeof req.body.senha === "string" ? req.body.senha : "";
    const conn = await banco.getConnection();
    try {
        const u = await usuarioAtual(req);
        if (!u) return respostaErro(res, 401, "Sessão expirada. Entre novamente.");
        if (!senha || !(await confirmarSenha(u.id_usuario, senha))) return respostaErro(res, 401, "Senha incorreta. A conta não foi excluída.");
        await conn.beginTransaction();
        await conn.execute(
            "DELETE FROM favoritos WHERE id_usuario = ? OR id_instrumento IN (SELECT id_instrumento FROM instrumentos WHERE id_usuario = ?)",
            [u.id_usuario, u.id_usuario]
        );
        await conn.execute("DELETE FROM instrumentos WHERE id_usuario = ?", [u.id_usuario]);
        await conn.execute("DELETE FROM obras WHERE id_usuario = ?", [u.id_usuario]);
        await conn.execute("DELETE FROM usuarios WHERE id_usuario = ?", [u.id_usuario]);
        await conn.commit();
        req.session.destroy(() => {});
        res.clearCookie("claveon.sid", { httpOnly: true, sameSite: "lax", secure: production });
        res.json({ mensagem: "Conta e conteúdos associados excluídos." });
    } catch (e) {
        await conn.rollback();
        tratarErro(res, e, "Excluir conta:");
    } finally { conn.release(); }
});

// Instrumentos: leitura pública, escrita e alterações só pelo proprietário
app.get("/api/instrumentos", async (req, res) => {
    try {
        const [rows] = await banco.execute(
            `SELECT i.id_instrumento AS id, i.id_usuario AS idUsuario, i.nome, i.descricao, i.imagem,
                    u.nome AS nomeUsuario, u.email AS emailUsuario
             FROM instrumentos i LEFT JOIN usuarios u ON u.id_usuario = i.id_usuario
             ORDER BY i.id_instrumento DESC`
        );
        const atual = await usuarioAtual(req);
        res.json(rows.map(i => ({
            id: i.id, nome: i.nome, descricao: i.descricao, imagem: i.imagem,
            podeGerenciar: !!atual && Number(atual.id_usuario) === Number(i.idUsuario),
            usuario: { nome: i.nomeUsuario || "Conta removida", email: i.emailUsuario || "" }
        })));
    } catch (e) { tratarErro(res, e, "Listar instrumentos:"); }
});
app.post("/api/instrumentos", exigirLogin, async (req, res) => {
    try {
        const nome = texto(req.body.nome), descricao = texto(req.body.descricao), imagem = texto(req.body.imagem) || null;
        if (!nome || nome.length > 150) return respostaErro(res, 400, "Informe um nome de instrumento (até 150 caracteres).");
        if (descricao.length > 5000 || !validarImagem(imagem)) return respostaErro(res, 400, "Descrição ou imagem inválida.");
        const u = await usuarioAtual(req);
        const [r] = await banco.execute(
            "INSERT INTO instrumentos (id_usuario, nome, descricao, imagem) VALUES (?, ?, ?, ?)",
            [u.id_usuario, nome, descricao, imagem]
        );
        res.status(201).json({ mensagem: "Instrumento cadastrado com sucesso!", id: r.insertId });
    } catch (e) { tratarErro(res, e, "Cadastrar instrumento:"); }
});
app.patch("/api/instrumentos/:id", exigirLogin, async (req, res) => {
    try {
        const id = idValido(req.params.id);
        if (!id) return respostaErro(res, 400, "ID de instrumento inválido.");
        const nome = texto(req.body.nome), descricao = texto(req.body.descricao), imagem = texto(req.body.imagem) || null;
        if (!nome || nome.length > 150 || descricao.length > 5000 || !validarImagem(imagem)) return respostaErro(res, 400, "Confira os campos do instrumento.");
        const [existente] = await banco.execute("SELECT id_usuario FROM instrumentos WHERE id_instrumento = ?", [id]);
        if (!existente.length) return respostaErro(res, 404, "Instrumento não encontrado.");
        if (Number(existente[0].id_usuario) !== Number(req.session.usuario.id)) {
            return respostaErro(res, 403, "Você não pode editar um instrumento de outra pessoa.");
        }
        await banco.execute(
            "UPDATE instrumentos SET nome = ?, descricao = ?, imagem = ? WHERE id_instrumento = ? AND id_usuario = ?",
            [nome, descricao, imagem, id, req.session.usuario.id]
        );
        res.json({ mensagem: "Instrumento atualizado com sucesso." });
    } catch (e) { tratarErro(res, e, "Editar instrumento:"); }
});
app.delete("/api/instrumentos/:id", exigirLogin, async (req, res) => {
    try {
        const id = idValido(req.params.id);
        if (!id) return respostaErro(res, 400, "ID de instrumento inválido.");
        const conn = await banco.getConnection();
        try {
            await conn.beginTransaction();
            const [rows] = await conn.execute("SELECT id_usuario FROM instrumentos WHERE id_instrumento = ? FOR UPDATE", [id]);
            if (!rows.length) { await conn.rollback(); return respostaErro(res, 404, "Instrumento não encontrado."); }
            if (Number(rows[0].id_usuario) !== Number(req.session.usuario.id)) {
                await conn.rollback(); return respostaErro(res, 403, "Você não pode excluir um instrumento de outra pessoa.");
            }
            await conn.execute("DELETE FROM favoritos WHERE id_instrumento = ?", [id]);
            await conn.execute("DELETE FROM instrumentos WHERE id_instrumento = ? AND id_usuario = ?", [id, req.session.usuario.id]);
            await conn.commit();
            res.json({ mensagem: "Instrumento excluído com sucesso." });
        } catch (e) { await conn.rollback(); throw e; }
        finally { conn.release(); }
    } catch (e) { tratarErro(res, e, "Excluir instrumento:"); }
});

// Obras: mesmas regras de propriedade
app.get("/api/obras", async (req, res) => {
    try {
        const [rows] = await banco.execute(
            `SELECT o.id_obra AS id, o.id_usuario AS idUsuario, o.titulo, o.descricao, o.imagem,
                    u.nome AS nomeUsuario
             FROM obras o LEFT JOIN usuarios u ON u.id_usuario = o.id_usuario
             ORDER BY o.id_obra DESC`
        );
        const atual = await usuarioAtual(req);
        res.json(rows.map(o => ({
            id: o.id, titulo: o.titulo, descricao: o.descricao, imagem: o.imagem,
            podeGerenciar: !!atual && Number(atual.id_usuario) === Number(o.idUsuario),
            usuario: o.nomeUsuario ? { nome: o.nomeUsuario } : null
        })));
    } catch (e) { tratarErro(res, e, "Listar obras:"); }
});
app.post("/api/obras", exigirLogin, async (req, res) => {
    try {
        const titulo = texto(req.body.titulo), descricao = texto(req.body.descricao), imagem = texto(req.body.imagem);
        if (!titulo || titulo.length > 150 || !imagem || !validarImagem(imagem)) return respostaErro(res, 400, "Informe um título e uma imagem válida.");
        if (descricao.length > 5000) return respostaErro(res, 400, "A descrição é muito longa.");
        const [r] = await banco.execute(
            "INSERT INTO obras (id_usuario, titulo, descricao, imagem) VALUES (?, ?, ?, ?)",
            [req.session.usuario.id, titulo, descricao, imagem]
        );
        res.status(201).json({ mensagem: "Obra cadastrada com sucesso!", id: r.insertId });
    } catch (e) { tratarErro(res, e, "Cadastrar obra:"); }
});
app.patch("/api/obras/:id", exigirLogin, async (req, res) => {
    try {
        const id = idValido(req.params.id);
        if (!id) return respostaErro(res, 400, "ID de obra inválido.");
        const titulo = texto(req.body.titulo), descricao = texto(req.body.descricao), imagem = texto(req.body.imagem);
        if (!titulo || titulo.length > 150 || !imagem || !validarImagem(imagem) || descricao.length > 5000) return respostaErro(res, 400, "Confira os campos da obra.");
        const [existente] = await banco.execute("SELECT id_usuario FROM obras WHERE id_obra = ?", [id]);
        if (!existente.length) return respostaErro(res, 404, "Obra não encontrada.");
        if (Number(existente[0].id_usuario) !== Number(req.session.usuario.id)) {
            return respostaErro(res, 403, "Você não pode editar uma obra de outra pessoa.");
        }
        await banco.execute(
            "UPDATE obras SET titulo = ?, descricao = ?, imagem = ? WHERE id_obra = ? AND id_usuario = ?",
            [titulo, descricao, imagem, id, req.session.usuario.id]
        );
        res.json({ mensagem: "Obra atualizada com sucesso." });
    } catch (e) { tratarErro(res, e, "Editar obra:"); }
});
app.delete("/api/obras/:id", exigirLogin, async (req, res) => {
    try {
        const id = idValido(req.params.id);
        if (!id) return respostaErro(res, 400, "ID de obra inválido.");
        const [r] = await banco.execute("DELETE FROM obras WHERE id_obra = ? AND id_usuario = ?", [id, req.session.usuario.id]);
        if (!r.affectedRows) {
            const [exists] = await banco.execute("SELECT id_obra FROM obras WHERE id_obra = ?", [id]);
            return respostaErro(res, exists.length ? 403 : 404, exists.length ? "Você não pode excluir uma obra de outra pessoa." : "Obra não encontrada.");
        }
        res.json({ mensagem: "Obra excluída com sucesso." });
    } catch (e) { tratarErro(res, e, "Excluir obra:"); }
});

// Favoritos pertencem sempre à sessão autenticada
app.get("/api/favoritos", exigirLogin, async (req, res) => {
    try {
        const [rows] = await banco.execute(
            `SELECT i.id_instrumento AS id, i.nome, i.descricao, i.imagem,
                    u.nome AS nomeUsuario, u.email AS emailUsuario
             FROM favoritos f
             INNER JOIN instrumentos i ON i.id_instrumento = f.id_instrumento
             LEFT JOIN usuarios u ON u.id_usuario = i.id_usuario
             WHERE f.id_usuario = ? ORDER BY f.data_favorito DESC`,
            [req.session.usuario.id]
        );
        res.json(rows.map(i => ({
            id: i.id, nome: i.nome, descricao: i.descricao, imagem: i.imagem,
            usuario: { nome: i.nomeUsuario || "", email: i.emailUsuario || "" }
        })));
    } catch (e) { tratarErro(res, e, "Listar favoritos:"); }
});
app.post("/api/favoritos", exigirLogin, async (req, res) => {
    try {
        const id = idValido(req.body.idInstrumento);
        if (!id) return respostaErro(res, 400, "Instrumento inválido.");
        const [rows] = await banco.execute("SELECT id_instrumento FROM instrumentos WHERE id_instrumento = ?", [id]);
        if (!rows.length) return respostaErro(res, 404, "Instrumento não encontrado.");
        const [jaExiste] = await banco.execute(
            "SELECT id_usuario FROM favoritos WHERE id_usuario = ? AND id_instrumento = ?",
            [req.session.usuario.id, id]
        );
        if (jaExiste.length) return respostaErro(res, 409, "Este instrumento já está nos seus favoritos.");
        await banco.execute("INSERT INTO favoritos (id_usuario, id_instrumento) VALUES (?, ?)", [req.session.usuario.id, id]);
        res.status(201).json({ mensagem: "Instrumento adicionado aos favoritos." });
    } catch (e) {
        if (e.code === "ER_DUP_ENTRY") return respostaErro(res, 409, "Este instrumento já está nos seus favoritos.");
        tratarErro(res, e, "Adicionar favorito:");
    }
});
app.delete("/api/favoritos/:idInstrumento", exigirLogin, async (req, res) => {
    try {
        const id = idValido(req.params.idInstrumento);
        if (!id) return respostaErro(res, 400, "Instrumento inválido.");
        const [r] = await banco.execute("DELETE FROM favoritos WHERE id_usuario = ? AND id_instrumento = ?", [req.session.usuario.id, id]);
        if (!r.affectedRows) return respostaErro(res, 404, "Favorito não encontrado.");
        res.json({ mensagem: "Instrumento removido dos favoritos." });
    } catch (e) { tratarErro(res, e, "Remover favorito:"); }
});

// Contato
app.post("/api/contatos", async (req, res) => {
    try {
        const nome = texto(req.body.nome), email = texto(req.body.email).toLowerCase();
        const assunto = texto(req.body.assunto), mensagem = texto(req.body.mensagem);
        if (!nome || nome.length > 100 || !validarEmail(email) || email.length > 150 || !assunto || assunto.length > 150 || !mensagem || mensagem.length > 5000) {
            return respostaErro(res, 400, "Preencha corretamente todos os campos.");
        }
        await banco.execute("INSERT INTO contatos (nome, email, assunto, mensagem) VALUES (?, ?, ?, ?)", [nome, email, assunto, mensagem]);
        res.status(201).json({ mensagem: "Mensagem enviada com sucesso! Obrigado pelo contato." });
    } catch (e) { tratarErro(res, e, "Contato:"); }
});

// Tratamento final de rotas de API inexistentes
app.use("/api", (req, res) => respostaErro(res, 404, "Rota da API não encontrada."));
app.use((err, req, res, next) => {
    console.error("Erro não tratado:", err);
    if (res.headersSent) return next(err);
    respostaErro(res, 500, "Erro interno do servidor.");
});

async function iniciarServidor() {
    try {
        await banco.query("SELECT 1");
        await banco.query(`CREATE TABLE IF NOT EXISTS sessions (
            session_id VARCHAR(128) NOT NULL PRIMARY KEY,
            expires DATETIME NOT NULL,
            sess MEDIUMTEXT NOT NULL,
            INDEX idx_sessions_expires (expires)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
        console.log("MySQL conectado e armazenamento de sessões preparado.");
    } catch (e) {
        console.error("MySQL indisponível na inicialização:", e.code || "", e.message);
        console.error("O site será servido, mas login e APIs que usam o banco não funcionarão até a conexão ser corrigida.");
    }
    app.listen(PORT, () => console.log(`Claveon disponível em http://localhost:${PORT}`));
}
iniciarServidor();
