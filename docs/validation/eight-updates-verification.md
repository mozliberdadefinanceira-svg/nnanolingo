# Verificação das oito atualizações — 13 dezembro 2026

## Verificado nesta retoma

- A conta do dono conserva o papel admin. A sessão do dono não pôde ser aberta pelo agente; os testes de painel e ações usaram uma conta temporária com o mesmo papel, sem alterar contas reais.
- Administração, Pagamentos, Solicitações, Lilas, Parceiros e Origens abriram sem erros. Pesquisa encontrou o dono. Atribuir, revogar e voltar a atribuir acesso funcionaram; a reativação preservou o prazo, a atribuição e o saldo.
- Cartão promocional flutuante medido a 351 px num ecrã móvel 360×640: conteúdo e botões completos sem rolagem.
- Criação de conta real de teste avançou diretamente às perguntas em 0,48 s. A troca login/criar conta manteve o formulário e não reabriu a seleção de país.
- As gravações da pergunta inicial e do elogio à escolha Trabalho reproduziram no navegador móvel. A gravação da primeira aula e a pausa foram exercitadas. O botão de orientação permite repetir depois de bloqueio de autoplay.
- Escolher Converso um pouco chegou à entrevista e preparou uma tentativa real. O exame curto terminou e reteve a colocação.
- O avaliador existente recebeu dois históricos sintéticos e fez chamadas reais à IA: iniciante → Classe 1; avançado B2 → Classe 16. Estes dois testes guardaram o resultado numa memória de teste, não numa nota de aluno real.
- A chamada ao vivo iniciou áudio e encerrou com microfone simulado. Não houve conversa completa com um aluno/microfone físico.
- Avisos de nova conta, comprovativo, exame, passagem, primeiro lugar e avanço rápido foram gerados pelas regras reais. Repetir o mesmo progresso não duplicou os avisos.
- Comprovativo fictício enviado com sessão do aluno foi mostrado e rejeitado pelo painel. Não houve pagamento real nem preços/contactos reais inventados.
- Contadores admin=3 e parceiro=2 apareceram em vermelho. Abrir uma área apagou apenas o seu contador. Uma leitura antiga não marcou avisos posteriores; outros destinatários e visitantes não leem mensagens privadas.
- Teste de push do painel foi simulado por não haver aparelho inscrito. Falha de transporte não conta como entrega; reservas de envio são limitadas e podem voltar a tentar.

## Limites e dependências

- Confirmar som num Android físico e entrevista inteira com microfone real.
- Confirmar push com aplicação fechada após publicação, implantação e ativação no aparelho.
- Os preços/contactos de pagamento e dados antigos não vieram no ZIP e continuam dependentes do dono.
- Não houve publicação nem implantação nesta retoma.

## Testes mantidos

As regras novas têm testes de país/encaminhamento, voz por toque, avaliação/limites/falhas, entrega e deduplicação. Os testes de integração privada e reativação usam apenas uma sessão temporária e um aluno de teste fornecidos pelas variáveis `AREA_INBOX_TEST_SESSION` e `AREA_INBOX_TEST_SUBJECT`; são ignorados numa execução normal sem essas variáveis.

## Resultado final

- Suite normal: 1.152 testes passaram; sete ignorados (seis de integração, executados separadamente com sucesso, e um legado).
- Integração: quatro testes de avisos privados e dois de reativação passaram no Lovable Cloud com sessão temporária.
- Última verificação do código: compilação sem erros.
- Avisos fictícios do dono/teste, comprovativo, atribuição de plano e benefícios foram removidos após os testes; o papel admin temporário foi retirado. A conta criada pelo formulário (`Verificação Final`) permanece, sem progresso ou plano fictícios.
