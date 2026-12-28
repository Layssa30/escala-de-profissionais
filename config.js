// Tudo que muda de uma empresa para outra fica aqui.
window.CONFIG = {
  empresa: "Sua Empresa",
  titulo: "Escala de profissionais",
  logo: "",                    // ex.: "logo.png" (coloque o arquivo na mesma pasta)
  corPrincipal: "#3b2f63",
  corDestaque: "#7fd1b9",
  // dias: 0 = domingo, 1 = segunda ... 6 = sábado
  profissionais: [
    { id: "p1", nome: "Marina Alves", area: "Atendimento", local: "Sala 1", inicio: "08:00", fim: "12:00", dias: [1, 3, 5] },
    { id: "p2", nome: "Rafael Costa", area: "Consultoria", local: "Sala 2", inicio: "13:00", fim: "18:00", dias: [1, 2, 4] },
    { id: "p3", nome: "Júlia Prado", area: "Treinamento", local: "Auditório", inicio: "09:00", fim: "16:00", dias: [2, 4] },
    { id: "p4", nome: "Otávio Luz", area: "Suporte", local: "Sala 3", inicio: "08:00", fim: "13:00", dias: [3, 6] }
  ]
};
