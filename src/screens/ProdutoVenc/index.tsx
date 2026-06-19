import {
  StyleSheet,
  Text,
  FlatList,
  View,
  TextInput,
  Image,
} from "react-native";
import { useState, useEffect } from "react";
import api from "../../api/api";

type Produto = {
  id: number;
  nome: string;
  valor: number;
  data_vencimento: string;
  imagem: string;
};

export default function ProdutosVencimento() {
  const [busca, setBusca] = useState("");
  const [produtos, setProdutos] = useState<Produto[]>([]);

  const limiteDiasAlerta = 90;

  useEffect(() => {
    carregarProdutos();
  }, []);

  async function carregarProdutos() {
    try {
      const response = await api.get("produtos");

      const listaApi = response.data?.resultadoSelecionaTodos ?? [];

      const formatados = listaApi.map((item: any, index: number) => ({
        id: item.id_produto ?? index,
        nome: item.nome_produto,
        valor: Number(item.valor_produto ?? 0),
        data_vencimento: item.data_vencimento,
        imagem: item.vinculo_imagem,
      }));

      setProdutos(formatados);
    } catch (err) {
      console.error(err);
      setProdutos([]);
    }
  }

  function diasRestantes(data: string) {
    const hoje = new Date();
    const venc = new Date(data);

    const diff = Math.ceil(
      (venc.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24)
    );

    return diff;
  }

  function statusProduto(data: string) {
    const dias = diasRestantes(data);

    if (dias < 0) return "vencido";
    if (dias <= limiteDiasAlerta) return "alerta";
    return "normal";
  }

  function formatarData(data: string) {
    const d = new Date(data);
    if (isNaN(d.getTime())) return "--/--/----";

    return `${String(d.getDate()).padStart(2, "0")}/${String(
      d.getMonth() + 1
    ).padStart(2, "0")}/${d.getFullYear()}`;
  }

  const filtrados = produtos.filter((p) =>
    p.nome.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Buscar produto..."
        placeholderTextColor="#aaa"
        value={busca}
        onChangeText={setBusca}
        style={styles.input}
      />

      <FlatList
        data={filtrados}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => {
          const status = statusProduto(item.data_vencimento);
          const dias = diasRestantes(item.data_vencimento);

          return (
            <View
              style={[
                styles.card,
                status === "vencido" && styles.vencido,
                status === "alerta" && styles.alerta,
              ]}
            >
            <Image
              source={{
                uri: `${api.defaults.baseURL}/uploads/Images/${item.imagem}`
              }}
              style={styles.imagem}
            />

              <View style={styles.info}>
                <Text style={styles.nome}>{item.nome}</Text>

                <Text>R$ {item.valor.toFixed(2)}</Text>

                <Text>Validade: {formatarData(item.data_vencimento)}</Text>

                <View
                  style={[
                    styles.badge,
                    status === "vencido" && styles.cardVermelho,
                    status === "alerta" && styles.cardAmarelo,
                  ]}
                >
                  <Text style={styles.badgeText}>
                    {dias < 0
                      ? "VENCIDO"
                      : dias === 0
                      ? "VENCE HOJE"
                      : `${dias} dias restantes`}
                  </Text>
                </View>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#310E10",
    padding: 15,
  },

  input: {
    backgroundColor: "#45462A",
    padding: 12,
    borderRadius: 10,
    color: "#fff",
    marginBottom: 15,
  },

  card: {
    backgroundColor: "#EAE0CB",
    flexDirection: "row",
    padding: 12,
    marginBottom: 10,
    borderRadius: 12,
    alignItems: "center",
  },

  imagem: {
    width: 80,
    height: 80,
    borderRadius: 10,
    backgroundColor: "#fff",
  },

  info: {
    flex: 1,
    marginLeft: 12,
  },

  nome: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },

  badge: {
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 20,
    alignSelf: "flex-start",
    backgroundColor: "#ccc",
  },

  cardAmarelo: {
    backgroundColor: "#f1c40f",
  },

  cardVermelho: {
    backgroundColor: "red",
  },

  badgeText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 12,
  },

  alerta: {
    borderLeftWidth: 5,
    borderLeftColor: "#f1c40f",
  },

  vencido: {
    borderLeftWidth: 5,
    borderLeftColor: "red",
    backgroundColor: "#ffd6d6",
  },
});