import { useState, useEffect } from 'react';
import axios from 'axios';
import type { Filme } from './types/Filme';

function App() {
  const [filmes, setFilmes] = useState<Filme[]>([]);
  
  // Estados do formulário
  const [titulo, setTitulo] = useState('');
  const [genero, setGenero] = useState('');
  const [ano, setAno] = useState('');

  // Estado para controlar a edição (se for null, estamos criando; se tiver ID, estamos editando)
  const [editandoId, setEditandoId] = useState<string | null>(null);

  useEffect(() => {
    buscarFilmes();
  }, []);

  const buscarFilmes = async () => {
    try {
      const resposta = await axios.get('http://localhost:3000/filmes');
      setFilmes(resposta.data);
    } catch (erro) {
      console.error("Erro ao buscar filmes:", erro);
    }
  };

  // Esta função agora decide se CRIA ou ATUALIZA
  const salvarFilme = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!titulo || !genero || !ano) {
      alert("Preencha todos os campos!");
      return;
    }

    try {
      if (editandoId) {
        // --- MODO EDIÇÃO (UPDATE) ---
        // Usa PUT para atualizar o filme existente
        const resposta = await axios.put(`http://localhost:3000/filmes/${editandoId}`, {
          titulo: titulo,
          genero: genero,
          ano: Number(ano)
        });

        // Atualiza a lista na tela substituindo o filme antigo pelo novo
        const listaAtualizada = filmes.map((f) => 
          f.id === editandoId ? resposta.data : f
        );
        setFilmes(listaAtualizada);
        
        // Limpa o modo de edição
        setEditandoId(null);
        alert("Filme atualizado com sucesso!");

      } else {
        // --- MODO CRIAÇÃO (CREATE) ---
        const resposta = await axios.post('http://localhost:3000/filmes', {
          titulo: titulo,
          genero: genero,
          ano: Number(ano)
        });
        setFilmes([...filmes, resposta.data]);
        alert("Filme cadastrado com sucesso!");
      }

      // Limpa o formulário
      setTitulo('');
      setGenero('');
      setAno('');

    } catch (erro) {
      console.error("Erro ao salvar filme:", erro);
    }
  };

  const deletarFilme = async (id: string) => {
    try {
      await axios.delete(`http://localhost:3000/filmes/${id}`);
      setFilmes(filmes.filter((filme) => filme.id !== id));
    } catch (erro) {
      console.error("Erro ao deletar:", erro);
    }
  };

  // Função chamada ao clicar no botão "Editar"
  const preencherFormularioParaEdicao = (filme: Filme) => {
    setEditandoId(filme.id); // Marca que estamos editando este ID
    setTitulo(filme.titulo); // Joga os dados para os inputs
    setGenero(filme.genero);
    setAno(filme.ano.toString());
  };

  // Botão para cancelar a edição
  const cancelarEdicao = () => {
    setEditandoId(null);
    setTitulo('');
    setGenero('');
    setAno('');
  }

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      <h1>Meus Filmes e Séries</h1>

      {/* Formulário Inteligente */}
      <div style={{ background: '#f0f0f0', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
        <h2>{editandoId ? 'Editar Filme' : 'Adicionar Novo'}</h2>
        
        <form onSubmit={salvarFilme}>
          <div style={{ marginBottom: '10px' }}>
            <input type="text" placeholder="Título" value={titulo} onChange={(e) => setTitulo(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <input type="text" placeholder="Gênero" value={genero} onChange={(e) => setGenero(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <input type="number" placeholder="Ano" value={ano} onChange={(e) => setAno(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
          </div>

          <button type="submit" style={{ padding: '10px 20px', background: editandoId ? 'orange' : 'green', color: 'white', border: 'none', cursor: 'pointer', marginRight: '10px' }}>
            {editandoId ? 'Atualizar' : 'Salvar'}
          </button>
          
          {editandoId && (
            <button type="button" onClick={cancelarEdicao} style={{ padding: '10px 20px', background: '#ccc', border: 'none', cursor: 'pointer' }}>
              Cancelar
            </button>
          )}
        </form>
      </div>

      {/* Lista de Filmes */}
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {filmes.map((filme) => (
          <li key={filme.id} style={{ 
            marginBottom: '10px', 
            border: '1px solid #ddd', 
            padding: '15px',
            borderRadius: '5px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'white'
          }}>
            <div>
              <h3 style={{ margin: '0 0 5px 0' }}>{filme.titulo}</h3>
              <p style={{ margin: 0, color: '#666' }}>{filme.ano} • {filme.genero}</p>
            </div>
            
            <div style={{ display: 'flex', gap: '10px' }}>
              {/* Botão Editar */}
              <button 
                onClick={() => preencherFormularioParaEdicao(filme)}
                style={{ background: '#f0ad4e', color: 'white', border: 'none', padding: '8px 12px', cursor: 'pointer', borderRadius: '4px' }}
              >
                Editar
              </button>
              
              {/* Botão Excluir */}
              <button 
                onClick={() => deletarFilme(filme.id)}
                style={{ background: '#d9534f', color: 'white', border: 'none', padding: '8px 12px', cursor: 'pointer', borderRadius: '4px' }}
              >
                Excluir
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;