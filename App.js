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
} from './src/database/Banco';

export default function App() {
  const [db, setDb] = useState(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [cep, setCep] = useState('');
  const [logradouro, setLogradouro] = useState('');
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
      await carregarUsuarios(banco);
    }

    iniciarBanco();
  }, []);

  async function carregarUsuarios(bancoAtual = db) {
    if (!bancoAtual) return;
    const lista = await selectUsuarios(bancoAtual);
    setUsuarios(lista || []);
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
      console.log('Erro ao buscar CEP', error);
      Alert.alert('Erro', 'Não foi possível consultar o CEP.');
    } finally {
      setCarregandoCep(false);
    }
  }

  function limparEndereco() {
    setLogradouro('');
    setBairro('');
    setCidade('');
    setEstado('');
  }

  function limparFormulario() {
    setNome('');
    setEmail('');
    setCep('');
    limparEndereco();
  }

  async function salvarUsuario() {
    if (!db) return;

    if (!nome.trim() || !email.trim() || !cep.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha nome, e-mail e CEP.');
      return;
    }

    await inserirUsuario(
      db,
      nome.trim(),
      email.trim(),
      cep.replace(/\D/g, ''),
      logradouro,
      bairro,
      cidade,
      estado
    );

    Alert.alert('Sucesso', 'Usuário cadastrado com sucesso.');
    limparFormulario();
    await carregarUsuarios();
  }

  async function excluirUsuario(id) {
    if (!db) return;

    Alert.alert('Excluir', 'Deseja remover este usuário?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await deletaUsuario(db, id);
          await carregarUsuarios();
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        ListHeaderComponent={
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Text style={styles.titulo}>Cadastro de Usuários com CEP</Text>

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
              <TextInput style={styles.input} value={logradouro} editable={false} />

              <Text style={styles.label}>Bairro</Text>
              <TextInput style={styles.input} value={bairro} editable={false} />

              <Text style={styles.label}>Cidade</Text>
              <TextInput style={styles.input} value={cidade} editable={false} />

              <Text style={styles.label}>UF</Text>
              <TextInput style={styles.input} value={estado} editable={false} />

              <TouchableOpacity style={styles.botaoPrincipal} onPress={salvarUsuario}>
                <Text style={styles.textoBotao}>Salvar usuário</Text>
              </TouchableOpacity>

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
            <Text style={styles.dado}>Bairro: {item.BAIRRO_US}</Text>
            <Text style={styles.dado}>Cidade: {item.CIDADE_US}</Text>
            <Text style={styles.dado}>UF: {item.ESTADO_US}</Text>

            <TouchableOpacity
              style={styles.botaoExcluir}
              onPress={() => excluirUsuario(item.ID_US)}
            >
              <Text style={styles.textoBotao}>Excluir</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6fb',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 8,
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  label: {
    fontWeight: '600',
    color: '#374151',
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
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
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  botaoSecundario: {
    backgroundColor: '#0f766e',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  botaoExcluir: {
    marginTop: 12,
    backgroundColor: '#dc2626',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  textoBotao: {
    color: '#fff',
    fontWeight: 'bold',
  },
  info: {
    marginTop: 12,
    color: '#2563eb',
    fontWeight: '600',
  },
  secao: {
    marginTop: 20,
    marginBottom: 12,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    paddingHorizontal: 20,
  },
  listaContent: {
    paddingBottom: 24,
  },
  cardUsuario: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  nomeUsuario: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  dado: {
    color: '#374151',
    marginBottom: 3,
  },
  vazio: {
    textAlign: 'center',
    color: '#6b7280',
    marginTop: 10,
  },
});
