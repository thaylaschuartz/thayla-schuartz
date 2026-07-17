import pg from 'pg';
import promptSync from 'prompt-sync';

const { Client } = pg;
const prompt = promptSync();

// ─────────────────────────────────────────
// CONFIGURAÇÃO DA CONEXÃO
// ─────────────────────────────────────────
function criarCliente() {
    return new Client({
        host:     'localhost',
        port:     5432,
        user:     'postgres',
        password: 'root',
        database: 'empresalegal'
    });
}

async function listarItens() {
    const client = criarCliente();
    try {
        await client.connect();
        const resultado = await client.query(
            'SELECT id, nome, categoria, quantidade, valor_uni FROM produtos ORDER BY nome'
        );

        console.log('\n╔════════════════════════════════════════════════════╗');
        console.log('║              EMPRESA LEGALL                       ║');
        console.log('╚════════════════════════════════════════════════════╝\n');

        if (resultado.rows.length === 0) {
            console.log('O estoque está vazio no momento.');
        } else {
            resultado.rows.forEach(item => {
                console.log(`[${item.id}] ${item.nome}`);
                console.log(`    Categoria: ${item.categoria} | Quantidade: ${item.quantidade} | Preço:R$ ${item.valor_uni}`);
                console.log('    ─────────────────────────────────────────');
            });
            console.log(`\nTotal de itens: ${resultado.rows.length}`);
        }
    } catch (erro) {
        console.log('❌ Erro ao listar produtos:', erro.message);
    } finally {
        await client.end();
    }
}

async function cadastrarProduto() {
    const client = criarCliente();
    try {
        await client.connect();

        console.log('\n CADASTRAR NOVO PRODUTO\n');
        const nome      = prompt('Nome do item: ');
        const categoria      = prompt('Categoria(Acessorios de limpeza/Produtos Quimicos): ');
        const quantidade     = prompt('Quantidade: ');
        const preco  = prompt('Preço:R$ ');
      
        if (!nome || !categoria || !quantidade || !preco) {
            console.log('❌ Nome, tipo e preço são obrigatórios.');
            return;
        }

        const produtoNovo = await client.query(
            `INSERT INTO itens (nome, categoria, quantidade,  preco)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [nome, categoria, quantidade, preco]
        );

        console.log('\n✅ Item cadastrado com sucesso!');
        console.log(`   ID: ${produtoNovo.rows[0].id} | ${produtoNovo.rows[0].nome}`);

    } catch (erro) {
        console.log('❌ Erro ao cadastrar:', erro.message);
    } finally {
        await client.end();
    }
}
async function listarCategoria() {
    const client = criarCliente();
    try {
        await client.connect();

        console.log('\n Listar Categoria\n');
        const buscar = prompt('Categoria desejada: ');
     
      
        if (!buscar) {
            console.log('❌ Sai dae.');
            return;
        }

        const c = await client.query('SELECT * FROM produtos ORDER BY categoria, nome');
        if(categoria = c.rows[0] ){
        categoria.rows.forEach(p => {
            console.log(`[${p.categoria}] ${p.nome}`);
        });
    }

    } catch (erro) {
        console.log('❌ Erro ao cadastrar:', erro.message);
    } finally {
        await client.end();
    }
}


async function menu() {
    let rodando = true;

    while (rodando) {
        console.log('\n╔════════════════════════════════════════╗');
        console.log('║     ⚗️  LOJA DO ALQUIMISTA VALDRIS     ║');
        console.log('╠════════════════════════════════════════╣');
        console.log('║  1 - Ver itens da loja                 ║');
        console.log('║  2 - Cadastrar novo item               ║');
        console.log('║  3 - Listar Categoria                ║');

        console.log('║  0 - Fechar a loja                     ║');
        console.log('╚════════════════════════════════════════╝');

        const opcao = prompt('\nEscolha uma opção: ');

        switch (opcao) {
            case '1': await listarItens();      break;
            case '2': await cadastrarProduto();    break;
            case '3' : await listarCategoria(); break;
    
            case '0':
                rodando = false;
                console.log('\n🧙 Até a próxima, aventureiro!\n');
                break;
            default:
                console.log('❌ Opção inválida. Tente novamente.');
        }
    }
}

menu();