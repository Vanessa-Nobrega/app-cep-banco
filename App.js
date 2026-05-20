import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  Banco,
  createTable,
  inserirUsuario,
  selectUsuarios,
  deletaUsuario,
  atualizarUsuario,
} from './src/database/Banco';

import { API_URL } from './src/services/api';

export default function App() {
  const [db, setDb] = useState(null);
  const [tipoBanco, setTipoBanco] = useState('sqlite');
  const [idEditando, setIdEditando] = useState(null);

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [cep, setCep] = useState('');
  const [logradouro, setLogradouro] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');
  const [usuarios, setUsuarios] = useState([]);
  const [carregandoCep, setCarregandoCep] = useState(false);

  useEffect(() => {
    async function iniciarBanco() {
      const banco = await Banco();
      await createTable(banco);
      setDb(banco);
      await carregarUsuarios(banco, 'sqlite');
    }

    iniciarBanco();
  }, []);

  async function trocarBanco(novoBanco) {
    setTipoBanco(novoBanco);
    setIdEditando(null);
    limparFormulario();
    setUsuarios([]);
    await carregarUsuarios(db, novoBanco);
  }

  async function carregarUsuarios(bancoAtual = db, bancoEscolhido = tipoBanco) {
    try {
      if (bancoEscolhido === 'sqlite') {
        if (!bancoAtual) return;

        const lista = await selectUsuarios(bancoAtual);
        setUsuarios(lista || []);
        return;
      }

      const resposta = await fetch(`${API_URL}/usuarios?db=mongo`);
      console.log('Status Mongo:', resposta.status);

      const lista = await resposta.json();
      console.log('Lista Mongo:', lista);

      const listaFormatada = lista.map((item) => ({
        ID_US: item._id,
        NOME_US: item.nome,
        EMAIL_US: item.email,
        CEP_US: item.cep,
        LOGRADOURO_US: item.logradouro,
        NUMERO_US: item.numero,
        COMPLEMENTO_US: item.complemento,
        BAIRRO_US: item.bairro,
        CIDADE_US: item.cidade,
        ESTADO_US: item.estado,
      }));

      setUsuarios(listaFormatada);
    } catch (error) {
      console.log('Erro ao carregar usuários:', error);
      Alert.alert('Erro', 'Não foi possível carregar os usuários.');
    }
  }

  async function buscarCep(valorCep) {
    const cepLimpo = valorCep.replace(/\D/g, '');

    if (cepLimpo.length !== 8) {
      Alert.alert('CEP inválido', 'Digite um CEP com 8 números.');
      return;
    }

    try {
      setCarregandoCep(true);

      const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const dados = await resposta.json();

      if (dados.erro) {
        Alert.alert('CEP não encontrado', 'Confira o CEP digitado.');
        limparEndereco();
        return;
      }

      setLogradouro(dados.logradouro || '');
      setBairro(dados.bairro || '');
      setCidade(dados.localidade || '');
      setEstado(dados.uf || '');
    } catch (error) {
      console.log('Erro ao buscar CEP:', error);
      Alert.alert('Erro', 'Não foi possível consultar o CEP.');
    } finally {
      setCarregandoCep(false);
    }
  }

  function limparEndereco() {
    setLogradouro('');
    setNumero('');
    setComplemento('');
    setBairro('');
    setCidade('');
    setEstado('');
  }

  function limparFormulario() {
    setNome('');
    setEmail('');
    setCep('');
    limparEndereco();
    setIdEditando(null);
  }

  function prepararEdicao(usuario) {
    setIdEditando(usuario.ID_US);
    setNome(usuario.NOME_US || '');
    setEmail(usuario.EMAIL_US || '');
    setCep(usuario.CEP_US || '');
    setLogradouro(usuario.LOGRADOURO_US || '');
    setNumero(usuario.NUMERO_US || '');
    setComplemento(usuario.COMPLEMENTO_US || '');
    setBairro(usuario.BAIRRO_US || '');
    setCidade(usuario.CIDADE_US || '');
    setEstado(usuario.ESTADO_US || '');
  }

  function montarUsuario() {
    return {
      nome: nome.trim(),
      email: email.trim(),
      cep: cep.replace(/\D/g, ''),
      logradouro: logradouro.trim(),
      numero: numero.trim(),
      complemento: complemento.trim(),
      bairro: bairro.trim(),
      cidade: cidade.trim(),
      estado: estado.trim(),
    };
  }

async function salvarUsuario() {
  if (!nome.trim() || !email.trim() || !cep.trim()) {
    Alert.alert('Campos obrigatórios', 'Preencha nome, e-mail e CEP.');
    return;
  }

  const usuario = montarUsuario();

  try {
    if (tipoBanco === 'sqlite') {
      if (!db) return;

      await inserirUsuario(
        db,
        usuario.nome,
        usuario.email,
        usuario.cep,
        usuario.logradouro,
        usuario.numero,
        usuario.complemento,
        usuario.bairro,
        usuario.cidade,
        usuario.estado
      );
    } else {
      console.log('Enviando para Mongo:', usuario);

      const resposta = await fetch(`${API_URL}/usuarios?db=mongo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(usuario),
      });

      const retorno = await resposta.json();
      console.log('Status salvar Mongo:', resposta.status);
      console.log('Retorno salvar Mongo:', retorno);

      if (!resposta.ok) {
        Alert.alert('Erro Mongo', retorno.erro || 'Erro ao salvar no MongoDB.');
        return;
      }
    }

    Alert.alert(
      'Sucesso',
      tipoBanco === 'sqlite'
        ? 'Usuário salvo no SQLite.'
        : 'Usuário salvo no MongoDB.'
    );

    limparFormulario();
    await carregarUsuarios(db, tipoBanco);
  } catch (error) {
    console.log('Erro ao salvar usuário:', error);
    Alert.alert('Erro', String(error.message || error));
  }
}
  async function editarUsuario() {
    if (!idEditando) return;

    if (!nome.trim() || !email.trim() || !cep.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha nome, e-mail e CEP.');
      return;
    }

    const usuario = montarUsuario();

    try {
      if (tipoBanco === 'sqlite') {
        if (!db) return;

        await atualizarUsuario(
          db,
          idEditando,
          usuario.nome,
          usuario.email,
          usuario.cep,
          usuario.logradouro,
          usuario.numero,
          usuario.complemento,
          usuario.bairro,
          usuario.cidade,
          usuario.estado
        );
      } else {
        const resposta = await fetch(`${API_URL}/usuarios/${idEditando}?db=mongo`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(usuario),
        });

        console.log('Status atualizar Mongo:', resposta.status);
      }

      Alert.alert('Sucesso', 'Usuário atualizado com sucesso.');
      limparFormulario();
      await carregarUsuarios(db, tipoBanco);
    } catch (error) {
      console.log('Erro ao atualizar usuário:', error);
      Alert.alert('Erro', 'Não foi possível atualizar o usuário.');
    }
  }

  async function excluirUsuario(id) {
    Alert.alert('Excluir', 'Deseja remover este usuário?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            if (tipoBanco === 'sqlite') {
              if (!db) return;
              await deletaUsuario(db, id);
            } else {
              const resposta = await fetch(`${API_URL}/usuarios/${id}?db=mongo`, {
                method: 'DELETE',
              });

              console.log('Status excluir Mongo:', resposta.status);
            }

            if (idEditando === id) {
              limparFormulario();
            }

            await carregarUsuarios(db, tipoBanco);
          } catch (error) {
            console.log('Erro ao excluir usuário:', error);
            Alert.alert('Erro', 'Não foi possível excluir o usuário.');
          }
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        ListHeaderComponent={
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Text style={styles.titulo}>Cadastro de usuário</Text>

            <Text style={styles.label}>Escolha o banco</Text>

            <View style={styles.linhaBotoes}>
              <TouchableOpacity
                style={[
                  styles.botaoBanco,
                  tipoBanco === 'sqlite' && styles.botaoBancoAtivo,
                ]}
                onPress={() => trocarBanco('sqlite')}
              >
                <Text style={styles.textoBotao}>SQLite Local</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.botaoBanco,
                  tipoBanco === 'mongo' && styles.botaoBancoAtivo,
                ]}
                onPress={() => trocarBanco('mongo')}
              >
                <Text style={styles.textoBotao}>MongoDB API</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.infoBanco}>
              Banco selecionado: {tipoBanco === 'sqlite' ? 'SQLite Local' : 'MongoDB API'}
            </Text>

            <View style={styles.card}>
              <Text style={styles.label}>Nome</Text>
              <TextInput
                style={styles.input}
                placeholder="Digite o nome"
                value={nome}
                onChangeText={setNome}
              />

              <Text style={styles.label}>E-mail</Text>
              <TextInput
                style={styles.input}
                placeholder="Digite o e-mail"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={styles.label}>CEP</Text>
              <View style={styles.linhaCep}>
                <TextInput
                  style={[styles.input, styles.inputCep]}
                  placeholder="Ex: 18117229"
                  value={cep}
                  onChangeText={setCep}
                  keyboardType="numeric"
                  maxLength={8}
                />

                <TouchableOpacity
                  style={styles.botaoSecundario}
                  onPress={() => buscarCep(cep)}
                >
                  <Text style={styles.textoBotao}>Buscar CEP</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Logradouro</Text>
              <TextInput
                style={styles.input}
                value={logradouro}
                onChangeText={setLogradouro}
                placeholder="Logradouro"
              />

              <Text style={styles.label}>Número</Text>
              <TextInput
                style={styles.input}
                value={numero}
                onChangeText={setNumero}
                placeholder="Número"
              />

              <Text style={styles.label}>Complemento</Text>
              <TextInput
                style={styles.input}
                value={complemento}
                onChangeText={setComplemento}
                placeholder="Complemento"
              />

              <Text style={styles.label}>Bairro</Text>
              <TextInput
                style={styles.input}
                value={bairro}
                onChangeText={setBairro}
                placeholder="Bairro"
              />

              <Text style={styles.label}>Cidade</Text>
              <TextInput
                style={styles.input}
                value={cidade}
                onChangeText={setCidade}
                placeholder="Cidade"
              />

              <Text style={styles.label}>UF</Text>
              <TextInput
                style={styles.input}
                value={estado}
                onChangeText={setEstado}
                placeholder="UF"
                maxLength={2}
              />

              <TouchableOpacity
                style={styles.botaoPrincipal}
                onPress={idEditando ? editarUsuario : salvarUsuario}
              >
                <Text style={styles.textoBotao}>
                  {idEditando ? 'Atualizar' : 'Salvar'}
                </Text>
              </TouchableOpacity>

              {idEditando && (
                <TouchableOpacity
                  style={styles.botaoCancelar}
                  onPress={limparFormulario}
                >
                  <Text style={styles.textoBotao}>Cancelar</Text>
                </TouchableOpacity>
              )}

              {carregandoCep && <Text style={styles.info}>Consultando CEP...</Text>}
            </View>

            <Text style={styles.secao}>Usuários cadastrados</Text>
          </ScrollView>
        }
        data={usuarios}
        keyExtractor={(item) => item.ID_US.toString()}
        contentContainerStyle={styles.listaContent}
        ListEmptyComponent={<Text style={styles.vazio}>Nenhum usuário cadastrado.</Text>}
        renderItem={({ item }) => (
          <View style={styles.cardUsuario}>
            <Text style={styles.nomeUsuario}>{item.NOME_US}</Text>
            <Text style={styles.dado}>E-mail: {item.EMAIL_US}</Text>
            <Text style={styles.dado}>CEP: {item.CEP_US}</Text>
            <Text style={styles.dado}>Logradouro: {item.LOGRADOURO_US}</Text>
            <Text style={styles.dado}>Número: {item.NUMERO_US}</Text>
            <Text style={styles.dado}>Complemento: {item.COMPLEMENTO_US}</Text>
            <Text style={styles.dado}>Bairro: {item.BAIRRO_US}</Text>
            <Text style={styles.dado}>Cidade: {item.CIDADE_US}</Text>
            <Text style={styles.dado}>UF: {item.ESTADO_US}</Text>

            <View style={styles.linhaBotoes}>
              <TouchableOpacity
                style={styles.botaoEditar}
                onPress={() => prepararEdicao(item)}
              >
                <Text style={styles.textoBotao}>Editar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoExcluir}
                onPress={() => excluirUsuario(item.ID_US)}
              >
                <Text style={styles.textoBotao}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff1f6',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 8,
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#831843',
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#be185d',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  label: {
    fontWeight: '600',
    color: '#9d174d',
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#f9a8d4',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  linhaCep: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  inputCep: {
    flex: 1,
  },
  botaoPrincipal: {
    marginTop: 18,
    backgroundColor: '#db2777',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  botaoSecundario: {
    backgroundColor: '#be185d',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  botaoCancelar: {
    marginTop: 10,
    backgroundColor: '#a78bfa',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  botaoEditar: {
    flex: 1,
    backgroundColor: '#ec4899',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  botaoExcluir: {
    flex: 1,
    backgroundColor: '#e11d48',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  botaoBanco: {
    flex: 1,
    backgroundColor: '#f9a8d4',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  botaoBancoAtivo: {
    backgroundColor: '#db2777',
  },
  linhaBotoes: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  textoBotao: {
    color: '#fff',
    fontWeight: 'bold',
  },
  info: {
    marginTop: 12,
    color: '#db2777',
    fontWeight: '600',
  },
  infoBanco: {
    marginTop: 8,
    marginBottom: 14,
    color: '#831843',
    fontWeight: '600',
  },
  secao: {
    marginTop: 20,
    marginBottom: 12,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#831843',
    paddingHorizontal: 20,
  },
  listaContent: {
    paddingBottom: 24,
  },
  cardUsuario: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 18,
    padding: 16,
    shadowColor: '#be185d',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#fbcfe8',
  },
  nomeUsuario: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#831843',
    marginBottom: 8,
  },
  dado: {
    color: '#4b5563',
    marginBottom: 3,
  },
  vazio: {
    textAlign: 'center',
    color: '#9d174d',
    marginTop: 10,
  },
});