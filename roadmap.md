## Classes 2–7 no modelo completo da Classe 1 — 17/12/2026
- [x] Reutilizar a sala animada e dar explicação, exemplo e repetição sem microfone a todos os 742 itens.
- [x] Manter prática de pronúncia e tradução nos dois sentidos; acrescentar formação de frases explicada com as 296 combinações oficiais.
- [x] Depois da provinha a 85%, fazer conversa participada com o tema e conteúdo anterior: compreender, formar e falar.
- [x] Voz Sulafat estrita nas Classes 2–7: 4.970 textos cobertos; só 80 falas novas (122 chaves), custo 0,232 créditos; quatro MP3 (~2 MB) no offline.
- [x] Classe 1 e Classes 8–24 inalteradas; 360+ testes focados passam, incluindo o percurso integral da aula 2.1.
- [ ] Navegador móvel: aula 2.1 abriu com áudio Sulafat real e avançou até à explicação 5 de 14; o percurso completo em tempo real não foi visto até ao fim.
- [ ] Corrigir ~33 exemplos ingleses gerados com erro nas Classes 4–7 (ex.: "These are she watches", "This is a studying") e 8 perguntas de diálogo; regravar só essas falas.

## Ajustes do teste no telemóvel — 13/12/2026
- [x] Microfone abre mas não grava: "pode falar" só quando o áudio abre; turno fecha se não vier resultado. Testado por teste; falta confirmar em Android real.
- [x] Ecrã de pronúncia: aviso offline só no início/definições; prática cabe sem rolagem em 360×640 e 360×800 (verificado no navegador).
- [x] Preparação offline: causa era barra por nº de ficheiros a parar nos pacotes de 13 MB (WAV). 19 pacotes recomprimidos (222→37 MB), só áudios do país do aluno, barra por bytes, 4 descargas em paralelo, corte de ligações presas. Total ~774→~455 MB. Falta confirmar no site publicado/Cloudflare.

## OpenAI com chave própria — 13/12/2026
- [x] Pedir e guardar OPENAI_API_KEY pelo campo seguro; preservar áudios gravados.
- [x] Migrar respostas, avaliações, comprovativos, transcrição, voz dinâmica e Live sem fallback Lovable.
- [x] Testar os contratos migrados (suite: 1.171 testes passam, 7 ignorados; 77 testes focados repetidos após última revisão) e um pedido real no navegador: OpenAI negou acesso; o aluno mantém a resposta e pode tentar de novo.
- [x] Dono libertou os modelos (19:46 UTC): texto, voz gerada e transcrição respondem com a chave, também pelo adaptador do aplicativo; sem alterações de código.
- [ ] Confirmar gpt-live-1.1 numa conversa por voz real no aplicativo (depende do dono, com microfone).
- [ ] Publicar e implantar a mesma revisão no Cloudflare quando o dono autorizar.

## Cópia fiel do projeto original — 13/12/2026
- [x] Código, 28 migrações, 584 ficheiros de média, buckets, início de sessão e tarefa de notificações (15 min) copiados para este projeto.
- [ ] Dados e utilizadores existentes: dependem de exportação das tabelas do projeto original.
- [x] Conta do dono criada e papel admin confirmado; seis áreas e ações administrativas verificadas com conta temporária com o mesmo papel.
- [x] Cloudflare (nanolingo.ducma.online): ligação aponta para esta cópia e o domínio está autorizado aqui.
- [ ] Cloudflare: publicar aqui, acrescentar o domínio aos Redirect URLs e implantar no Cloudflare a partir do repositório desta cópia (dono).

## Notificações Web Push em segundo plano — 13/12/2026
- [x] Três tabelas protegidas, inscrição/preferências, permissão após a primeira aula ou teste, definições e instruções para iPhone; sem alterar planos, pagamentos ou Lilas.
- [x] Envio VAPID só no Lovable Cloud, eventos de conta, tarefa gerida de 15 minutos (96 verificações/dia), prioridades, limites, TTL, limpeza e cliques assinados.
- [x] Push acrescentado ao worker offline gerado, Administração com teste/estatísticas, lembretes locais offline e ponte de cliques para nanolingo.ducma.online.
- [x] Testes automáticos de horário, prioridade, limite diário, pagamento/retoma, deduplicação, sincronização, worker e transporte.
- [x] Painel, contadores, envio simulado e regras de entrega verificados na pré-visualização; exportação/publicação continuam sob decisão do dono.
- [ ] Receção real com app fechado em Android/iPhone: depende de publicação/deploy, aparelhos físicos e do domínio nanolingo.ducma.online deixar o erro 525. Não publicar sem autorização.

## Correções Teacher e auditoria do ensino — 12/12/2026 17:23
- [x] Compra avulsa de Lilas: máximo por compra de 2.000 MT / R$ 500, sem limitar planos.
- [x] Teacher: 30 mensagens recentes; atribuição administrativa com plano/Lilas; áudio medido no servidor e chamadas diretas protegidas.
- [x] Classe 7: ordinais faltantes nas datas.
- [x] Aulas 2+: revisão inicial de 2–3 itens e combinações em repetição espaçada.
- [x] Provas cumulativas com vocabulário de uma palavra.
- [x] Classes 4–7: explicações específicas e conversas reais.
- [x] Classes 6–7: sessões mais leves sem alterar os temas oficiais.
- [x] Testes e verificação final; aulas, revisão, jogos e defesas nunca cobram Lilas.

- Verificado: conversa com 50 mensagens usa as últimas 30; áudio inválido não cobra; Basic/Advanced atribuem 10/30 Lilas sem duplicar; limites 2.000 MT/R$500 bloqueiam compras excedentes; aula inicia com três itens pendentes.
- Suite completa: 1.074 testes passam, 1 ignorado; últimas alterações: 459 testes passam, incluindo pausa a cada três ordinais.
- Áudio real no telemóvel e voz Premium continuam por confirmar com microfone real; medições e rejeição de áudio manipulado foram testadas.

## Planos, comprovativos e aprendizagem — 12/12/2026 16:36
- [x] Planos: todas as classes, Básico 3 meses + 10 Lilas, Avançado 6 meses + 30; preços do administrador, renovação e aviso promocional.
- [x] Aprovação IA com acesso/Lilas imediatos; comissão pendente, confirmação imediata e rejeição com reversão e mensagens aos dois.
- [x] Certificados sem distinção de plano; manter regras de conclusão.
- [x] Gratuito discreto: regras só depois da escolha, nunca nos planos gerais; pagamentos em destaque.
- [x] Primeira aula gratuita, explorar planos e teste de 5 dias numa classe com WhatsApp e regra de inatividade.
- [x] Erros de jogos/leitura em Exercícios, repetição e ajuda; palavras frequentes e conectores.
- [x] Jogo e exercícios de conjugação; testes e verificação final.
- [x] Renovação confirmada: novo comprovativo, nunca cobrança automática.
- Notícias no Teacher: pendente por decisão do dono, não implementar agora.

- Verificado com contas temporárias: preços editáveis, gratuito discreto/WhatsApp obrigatório, ativação persistente, IA com comprovativo de texto, planos e Lilas, comissão pendente/confirmada, preço protegido e rejeição com mensagens distintas. 1.048 testes passam na suite completa; 45 testes das últimas alterações passam; compilação sem erros. Dados fictícios removidos.
- [x] Navegador: conjugação incorreta/correta e continuidade offline, leitura até significado, ditado/correção, palavras/ajuda de 10 s; teste grátis abre após 1 dia sem avanço e bloqueia após 2 dias com explicação e pagamento, persistente após reload.

## Lilas, compra e jogos gratuitos — pedido de 12/12/2026
- [ ] Confirmar com um áudio real gravado no telemóvel (o ambiente de teste não tem microfone) e a cobrança Premium numa chamada real.
- [x] Teacher Nano: 2 Lilas por texto; Económico 10 Lilas por minuto de áudio do aluno + resposta; Premium 20 Lilas por minuto; 1 Lila = 1 MT = R$ 0,10; preços editáveis na Administração; nunca descontar numa resposta falhada.
- [x] Compra de Lilas com cálculo imediato, mínimos 20 MT / R$ 2, dados de pagamento e Pix manotchiwassdam@gmail.com, comprovativo em texto ou imagem, análise de IA, aprovação/recusa com motivo e espera de 24 h; suporte no WhatsApp do M-Pesa.
- [x] Administração: aprovar/recusar pedidos, atribuir, diminuir e ajustar Lilas; reduções exigem motivo e notificam o aluno.
- [x] Falta de créditos da IA: mensagem amigável de atualização e botão de WhatsApp ao entrar e ao enviar, sem erro técnico nem cobrança.
- [x] Corrigir áudio do Teacher Nano que chega como "objeto".
- [x] Jogos sempre gratuitos, sem plano e sem Lilas: Desafio da leitura progressivo, com tradução e interpretação IA nos níveis avançados; Ditado pré-programado com vozes Francisca/Jennifer; Palavras e nomes com 10 s, alternativas e repetição das dificuldades; tudo o que for local deve funcionar offline.

## Teacher Nano — professor virtual de IA (pedido atual)
- [x] Nova aba "Teacher Nano" na navegação; ao entrar, duas opções: Aprender e Conversar.
- [x] Modo "Económico" completo: transcrição → resposta → leitura em voz alta, verificado com conta real (resposta certa, voz gerada, conversa guardada na base de dados).
- [x] Modo "Premium" ligado ao relay de voz em tempo real (endpoint próprio, bilhete verificado). O áudio da chamada não foi ouvido neste ambiente: o navegador de teste não tem microfone.
- [x] Voz ou texto à escolha; voz do professor entre mulher e homem com sotaque americano, por defeito mulher calma e calorosa.
- [x] Saldo de "Lilas" sempre 0, só visual: não bloqueia nem desconta; acesso gratuito por enquanto (o aviso de plano não aparece nesta página).
- [x] Língua acompanha o nível: primeiros níveis maioritariamente português, avançados maioritariamente inglês, perto de B2 só inglês; o bate-papo é sempre em inglês.
- [x] Não aceitar respostas curtas: pedir a frase completa, explicar como, perguntar de novo e pedir para repetir.
- [x] Correção de pronúncia: dizer qual foi a palavra, explicar língua e boca, dizer devagar sílaba a sílaba, depois na velocidade normal, e pedir para repetir.
- [x] Conversa infinita com a IA a puxar assunto; propor entrevistas ligadas ao sonho do aluno; avaliar o nível de inglês.
- [x] Avatar com humor e emoção: sorri, ri, celebra quando acerta, pequenas brincadeiras, nunca goza com os erros.
- [x] Memória: nome, sonho, interesses, erros que repete e a última conversa; guardar histórico das conversas. (Verificado: guardou "Ana", o sonho da padaria, futebol e música, o erro da palavra "flour", e abriu a conversa seguinte com "Hi Ana!")
- [ ] Pesquisar respostas (ex.: notícias): o professor ainda não tem ferramenta de pesquisa; responde só com o que já sabe.
- [ ] Ouvir a chamada Premium num navegador com microfone (pré-visualização ou app publicado).

## Segunda cópia fiel (12/12/2026, a partir do ZIP living-app-mirror)
- [x] Código, testes, documentos e pendências copiados sem alterações; base de dados recriada com as 16 migrações originais idênticas; armazenamento de comprovativos/imagens criado vazio; login por email/telefone + senha mantido.
- [x] 584 gravações, imagens e vídeo copiados para este projeto e todos os links apontados para as cópias novas; página de vendas, vídeo e gravação da 1ª Classe verificados. Aula da 1ª Classe aberta com conta e plano ativo: apresentação, as 12 explicações da professora e as 8 práticas guiadas tocaram e avançaram com as respostas certas; o exercício de tradução começou a tocar. A aula inteira até ao fim ainda não foi vista — o navegador de teste largou a página a meio.
- [x] Conta mozliberdadefinanceira@gmail.com encontrada e papel admin atribuído em user_roles.
- [ ] Reintroduzir dados de pagamento e preços em Administração › Pagamentos (o ZIP não traz dados).
- [ ] Importar alunos, progresso e pagamentos antigos: precisa de exportação das tabelas do projeto original.

## Voz Sulafat — Classes 2 a 7 (pedido atual)
  - Retoma de 11/12/2026: nove lotes novos (20–28) guardados, 52,3 minutos e 2,849 créditos de geração; todos reproduzidos online e por Blob offline. O serviço recusou o lote 29 por falta de créditos; nenhuma tarefa ficou a correr.
- [x] Gerar apenas as gravações Sulafat das Classes 2–7, reutilizando falas já gravadas da 1ª Classe; não alterar as Classes 8–24.
  - 37/37 lotes gerados e guardados no CDN deste projeto, aproximadamente 193 minutos e 10,523 créditos de geração (5,493 + 2,849 + 2,181). Os oito últimos (29, 30, 32–37; 39,9 minutos) foram gravados em 11/12/2026 a partir do plano aprovado, sem repetir lotes; os oito ficheiros respondem com áudio no servidor de pré-visualização. Falta medir estes oito lotes e os 17–19.
- [x] Catálogo partilhado integrado no ensino/prática/exercícios/provinha/passagem: 3.447 falas do plano original resolvidas; sequências mistas preservam gravações existentes quando há explicações novas. 1ª Classe preservada.
- [x] 37 lotes originais reproduzidos online e por Blob offline no Chromium; todas as URLs do catálogo incluídas no inventário offline. 3.421 falas originais Sulafat e 26 partilhadas.
- [x] Gravar em Sulafat as 2.018 falas sem gravação exata (Classes 4–7), autorizado pelo dono em 13/12/2026: cobertura completa, zero blocos pendentes e zero exclusões.
  - [x] 45 de 51 blocos gravados (cerca de 3 h 10 min, 10,999 créditos), medidos e ligados às aulas e ao uso offline: 1.569 falas passam a usar Sulafat (`voice-pack-sulafat-additions.json`).
  - [x] Blocos 41, 44, 47, 48, 50 e 51 concluídos: 427 falas; os 45 blocos anteriores e as suas 2.808 chaves foram preservados sem alteração.
  - [x] As 22 falas antes excluídas foram corrigidas e ligadas, incluindo horas; números transcritos em algarismos foram comparados por extenso sem repetir tomadas válidas. Onze ficheiros novos reproduziram offline por Blob; 15 testes passaram.
  - [ ] Ouvir uma aula das Classes 4–7 no telemóvel do dono (não verificado por escuta humana).
- [x] Classes 17–24 (1.394 falas sem gravação, ~5,5 créditos): o dono respondeu "só Classes 4–7"; ficam com a voz do aparelho, não gravar sem novo pedido.
  - [x] Vinte e nove ficheiros reproduzidos online e por Blob local sem internet; três testes do levantamento passam. Isto verifica os ficheiros, não as aulas ainda sem integração.
  - [x] 37 lotes medidos; 138 falas sinalizadas revistas (76 aceites, 62 excluídas, que ficam com a voz do aparelho); pacote `voice-pack-classes-2-7.json` ligado às aulas e ao uso offline; testes passam.
  - [x] (antigo) Rever 113 diferenças sinalizadas em 17 lotes medidos e medir os lotes 17–19 já gravados; detalhes e medições guardados em `docs/validation/sulafat-classes-two-seven-review.json`. Não são 113 erros confirmados da gravação.

## Voz Sulafat — Classes 8 a 16 e escuta dos exames B1/B2 (pedido de 11/12/2026)
- [x] Gravar em Sulafat os 41 lotes (01–22 anteriores; 23–41 gravados em 11/12/2026, cerca de 77 minutos, sem regravar 01–22).
- [x] Medir e rever: 39 falas sinalizadas; 27 aceites (diferenças de transcrição, sobretudo números), 12 excluídas por fala cortada ou limites duvidosos e lidas pela voz do aparelho. Revisão em `docs/validation/sulafat-classes-eight-sixteen-review.json`.
- [x] Ligar às aulas 8–16 e à escuta dos exames: 2.761 falas no catálogo `voice-pack-classes-8-16.json`, guardadas para uso offline; inglês gravado nunca é abrandado pelo ritmo calmo, só pelos botões de ouvir devagar. Ritmo inglês medido: ~200–270 palavras/min.
- [ ] Ouvir uma aula 8–16 e uma escuta de exame no telemóvel do dono (não verificado por escuta humana).
- [x] 12 falas excluídas regravadas em Sulafat, verificadas e ligadas (retake-01..12).

## Próximas tarefas do dono — após B1/B2, nesta ordem
- [x] Executar testes das habilidades 8–24: 27 testes novos passam; 83 ecrãs abrem sem erros; leitura, escrita/mediação/conversa com IA real, rascunho após recarga e temporizador/limite de 800 palavras do projeto verificados.
- [x] Transcrever e comparar os 313 ficheiros Sulafat restantes, sem áudio novo: 300 correspondências ≥85%, 13 diferenças sinalizadas em docs/validation/sulafat-class-one.md.
- [x] Atualizar os itens de habilidades 8–12 e 13–15, que já foram construídos.
- [x] Manter os exames C1/C2 sem alterações.

## Exames B1 e B2 — pedido do dono (sem publicar)
- [x] Quatro partes com matéria das Classes 8–12 e 13–16; escuta/leitura sem IA, escrita/mediação com respostas livres e IA.
- [x] Regras: 80% por parte, 85% geral; defesa IA por voz com 90%; duas horas de espera; três tentativas pagas por dia; fechamento da defesa aprovada.
- [x] Certificado reutilizável com PDF, partilha WhatsApp e código público; emissão protegida depois da defesa aprovada.
- [x] Verificar aprovação/reprovação e espera na UI, escrita/mediação com IA real nos dois níveis, bloqueios diretos 13/17, defesa simulada (89% rejeitados / 90% aprovados) e certificados/PDF/verificação pública. 107 testes focados passam; suite completa: 920 passam, 1 legado suspenso.
- [ ] Confirmar conversa audível da defesa por voz: ticket e sessão criados, mas o ambiente de teste não ligou a mídia (Voice media did not connect); precisa de chamada no navegador do dono. Não publicar.

## Cópia fiel para este projeto (a partir do ZIP do GitHub)
- [x] Código, páginas, testes, scripts, notas e esta lista de pendências copiados sem alterações.
- [x] Base de dados recriada com as 10 migrações originais, idênticas; armazenamento de comprovativos e imagens de pagamento criado vazio.
- [x] Copiadas as 422 imagens e áudios (306 MB) para este projeto, com os mesmos endereços e tamanhos conferidos.
- [x] Atribuir administrador depois que mozliberdadefinanceira@gmail.com criar conta neste projeto.
- [ ] Reintroduzir dados de pagamento (M-Pesa, e-Mola, banco, Pix) e preços em Administração › Pagamentos: o ZIP não traz dados.
- [ ] Importar alunos, progresso e pagamentos antigos: precisa de exportação das tabelas do projeto original.
- [ ] Todas as pendências abaixo vieram do projeto original e continuam abertas tal como estavam.

## Documento oficial do currículo
- [x] Guardar no projeto o currículo oficial enviado pelo dono, cópia exata: `docs/nanolingo-curriculo-completo.md`.

## Retoma das pendências recentes
- [x] Âmbito corrigido pelo dono: finalizar somente aulas 6.1/9.1, banco de palavras, diagnóstico do som e acesso temporário; não repetir Classes 13–15 nesta atualização.
- [x] Confirmar ajudas das aulas 6.1/9.1, pausa/retoma e banco no livro após recarregar, em telemóvel e computador; toques repetidos não aumentam encontros.
- [x] Reproduzir a palavra water com gravação real: eventos loadedmetadata → seeked → playing confirmados, sem erros. A falha anterior não se reproduziu; não há causa confirmada nem alteração global do áudio.
- [x] Conferir e remover o acesso temporário dos dois alunos de teste identificados: o anterior já não existia; removido o acesso criado nesta retoma, com contagem final de zero registos.

## Currículo v6 — Classes 2 a 12 (aulas ativas; sem publicar)
- [x] Ler currículo enviado; manter a 1ª Classe intacta e reutilizar o seu formato.
- [x] Classes 2 e 3: conteúdo e percurso guiado integrados; aulas 2.1 e 3.1 percorridas até à conclusão com voz simulada.
- [x] Não gerar novas gravações Sulafat por decisão do dono; usar voz do aparelho por agora.
- [x] Classes 4–7 revistas contra o documento e ativadas (4: 21 aulas, 5: 20, 6: 28, 7: 39).
- [x] Classes 8–12 escritas e ativadas só com os temas do documento (8: 15 aulas, 9: 15, 10: 18, 11: 12, 12: 14); aulas antigas das Classes 2–10 já não aparecem.
- [x] Regra do dono: nenhuma aula fora do currículo/documentação; títulos das Classes 2–12 conferidos com o documento.
- [x] Faixas de habilidades 8–12 construídas: leitura/escrita, escuta longa da 10ª, mediação e conversa com correção; exame B1 de quatro partes e defesa/certificado implementados e testados (conversa audível depende do navegador do dono).
- [x] Palavras de passagem tocáveis nas Classes 4–12 e banco com contagem: 8 testes das regras passam, incluindo união do progresso e isolamento entre contas. Aulas 4.1/6.1/9.1 verificadas com tradução/pista visual/contexto, pausa/retoma, toques repetidos e livro após recarregar; gravação real de water reproduzida sem erros. Corrigido o singular “1 encontro”; som anterior não reproduzido, causa não confirmada. Voz/microfone físicos não verificados.
- [ ] Testar com voz real no telefone; gravações Sulafat das classes novas só quando o dono pedir.

# NanoLingo — expansão da trilha

## Exercícios, exame e defesa oral — somente Classe 1 (sem publicar)
- [x] Confirmar âmbito: somente Classe 1; Classes 2–10 mantêm avaliações e exames atuais.
- [x] Substituir avaliações por exercícios mistos e exigir conclusão + 85% para desbloquear.
- [x] Criar três fases de exame local, sem pronúncia e com limites de repetição.
- [x] Implementar defesa IA por voz, avaliação de conteúdo, 90% e espera de 2h protegida.
- [x] Alterar espera após reprovação para duas horas e recomendar revisão dos temas/exercícios.
- [x] Encerrar definitivamente a defesa aprovada para impedir novas chamadas pagas; exercícios e exame continuam repetíveis.
- [x] Testar regras, exercícios 1/2 e três fases completas autenticadas com fala simulada e áudio real; preservar as aulas Sulafat.
- [ ] Validar conversa audível da defesa, prazos e personagens de ponta a ponta: ligação de voz no ambiente de teste não chegou a criar uma sessão; requer chamada real na pré-visualização, sem publicar.

## Correção da sequência de voz da Classe 1
- [x] Gravar em Sulafat a instrução completa “Escuta e repete depois de mim. O microfone abre automaticamente.” e completar 38 textos portugueses ausentes (59 chaves em pt-PT/pt-BR); todos transcritos e validados, com correções nas falas incompletas ou trocadas.
- [x] Exigir áudio concluído antes da captura na prática, exercício e provinha; falhas permitem repetir áudio, nunca abrir microfone silencioso.
- [x] Remover texto de segurança da provinha e testar sequência, repetição e transição entre perguntas nos dez temas.

## Amostra isolada Good morning
- [x] Criar /amostra-good-morning com quadro branco animado, mão seguindo o traço, nascer do sol, personagens e legendas pelo relógio do áudio; aulas intactas.
- [x] Reutilizar apenas trechos da Ava enviada, português calmo aprovado e inglês restaurado ao ritmo normal; nenhuma mudança global de voz.
- [x] Áudio de 22 s / 223 KB guardado localmente; 4 testes passam, computador/telemóvel sem erros ou overflow, pausa sincronizada e recarga com downloads de áudio bloqueados.
- [ ] Reabertura totalmente offline no app instalado do domínio: aguarda deploy e teste físico, pois a pré-visualização não registra o worker.

## Offline no domínio Cloudflare
- [x] Gerar sw.js e Workbox na pasta pública real do deploy (dist/client no Lovable, .output/public fora), antes do catálogo de arquivos do servidor; cabeçalhos de atualização para sw.js.
- [x] 24 testes passaram; geração real de sw.js/Workbox verificada e conta temporária standalone manteve três recargas e abriu a aula com serviços online bloqueados. Worker real no domínio ainda depende de deploy; pré-visualização não o registra.
- [ ] Confirmar atualização no domínio publicado; depende de novo deploy Cloudflare.

## Identidade NanoLingo e sessão persistente
- [x] Substituir também o favicon.ico antigo pelo mascote NanoLingo.
- [x] Restaurar imediatamente a conta guardada, sem página de vendas intermédia nem logout por verificação transitória.
- [x] Testar recarregamento autenticado (3 recargas sem página de vendas) e conservar a limpeza de dados apenas na saída explícita.

## Instalação e reabertura offline (Ducma005x)
- [x] Corrigir páginas offline e conservar acesso local da conta sem chamadas bloqueantes à rede.
- [x] Convidar a instalar após as perguntas e antes do WhatsApp, com instalação nativa/iOS e opção de pular.
- [x] Manter convite no topo do navegador e sugerir instalação ao iniciar, sem barreiras no aplicativo instalado.
- [x] 483 testes passaram; conta temporária verificou perguntas → instalação → WhatsApp, convite no navegador, entrada direta standalone simulada e navegação sem internet; computador e instruções iOS sem overflow. Worker gerado isoladamente com a configuração real abriu/recarregou rota não visitada offline.
- [ ] Reabertura real no telemóvel instalado: aguarda publicação e telefone físico; pré-visualização não registra worker e não oferece instalação nativa real.

## Targeted storage security finding
- [x] Load and fix only `lov_db_storage_objects_owner_unbound_v1_2a56cdb9d6d605d7`.
- [x] Remove broad student reads, preserve authenticated signed checkout images, verify direct access is denied, and mark the finding resolved; no other finding changed.

## Áudios prontos das aulas e boas-vindas
- [x] Gerar 5.408 trechos bilingues reais em 39 coleções, sem depender do motor de voz do aparelho.
- [x] Reproduzir automaticamente as explicações das aulas e as boas-vindas no primeiro toque, com alternativa segura.
- [x] Verificar aula, pronúncia, boas-vindas e dois turnos automáticos de microfone no navegador com conta temporária; 280 testes passam, sem teste em Android físico.

## Ritmo falado e microfone no Android
- [x] Corrigir fallback português pt-BR e recuperação sem saltar explicações.
- [x] Ensinar inglês → significado → repetir inglês → microfone → elogio → compreensão em português, com transições curtas.
- [x] Testar falhas de voz e verificar a aula autenticada com motores simulados; 268 testes passam, microfone abre 13–21 ms após a fala, sem teste em Android físico.

## Organização administrativa
- [x] Separar saques pendentes do histórico e filtrar por país e período.
- [x] Filtrar alunos por contas de hoje, ontem ou desta semana, mantendo país em destaque.
- [x] Destacar pagamentos pendentes no topo e ligar às solicitações.
- [x] Testar regras de filtragem e verificar o painel autenticado; 263 testes passam.

## Layout sem rolagem
- [x] Compactar autenticação e escolha de país, sem mascote inicial e sem rolagem.
- [x] Adaptar lição e sessão prática a uma única tela, mantendo voz e controlos.
- [x] Verificar autenticação e lição em celular e computador, sem overflow vertical; 257 testes passam.

## Comprovativos e acesso temporário
- [x] Liberar o plano temporariamente após envio e tornar aprovação/rejeição atómicas e protegidas.
- [x] Pedir motivo de rejeição, avisar o aluno e oferecer WhatsApp de suporte.
- [x] Testar envio de ficheiro, Básico temporário e aprovado, upgrade Avançado temporário, rejeição para Grátis e aviso com conta temporária; 248 testes passam.

## Partilha de progresso no WhatsApp
- [x] Adicionar mensagem com ofensiva, XP e convite pessoal nas comemorações, convites e Início.
- [x] Testar o link e verificar a partilha com uma conta temporária autenticada em computador e celular; lição concluída com voz simulada.

- [x] Destacar a escolha do país antes do cadastro, com bandeiras e avanço para o formulário.
- [x] Fixar bandeira/prefixo no celular e limitar os dígitos pelo país, com testes.
- [x] Confirmar no acesso e no fluxo real que o progresso continua sincronizado na nuvem.

- [x] Cápsula local da própria voz, comparação antes/depois e gestão das gravações.
- [x] Reações afetivas e animadas do NanoLingo nas lições e jogos.
- [x] Baús surpresa por vitória, combo e recorde, com coleção no Livro B2.
- [x] Testar regras (158 testes) e verificar gravação, comparação, exclusão, combo, recorde e coleção persistente no navegador; captação com microfone sintético, sem teste em telefone físico.

- [x] Corrigir áudio automático e botões na etapa de significado em português, com idioma regional e testes.
- [x] Apresentar telas e botões apenas na primeira utilização, com áudio português e destaques visuais; manter orientação falada em cada etapa das lições sempre.

- [x] Criar 10 módulos progressivos com 60 lições e 360 expressões reais, priorizando inglês americano nos áudios e expressões.
- [x] Acrescentar contexto de uso às lições e melhorar a apresentação da trilha.
- [x] Adaptar exames aos módulos maiores, mantendo desbloqueio, recuperação e 80% de acerto.
- [x] Atualizar minijogos para usar o vocabulário ampliado.
- [x] Testar regras, navegação, lição avançada e exame completo no navegador.
- [x] Tornar as lições ativas por voz, com cartões claros, confirmação da fala e sem introduções passivas.
- [x] Destacar o idioma exigido junto ao microfone com símbolos fixos.
- [x] Manter o ensino na mesma palavra até acertar, com tolerância de pronúncia; testes continuam avançando após erro.
- [x] Adicionar guia fonético aproximado, áudio normal/pausado e destaque sincronizado das palavras.
- [x] Testar as regras e o fluxo no navegador, com áudio simulado e respostas por teclado.
- [x] Classes (MZ) / Séries (BR), confirmação de respostas quase certas e 2 tentativas por exercício.
- [x] Criar objetos pessoais com quatro itens iniciais, fotos, tradução editável, voz e guia fonético.
- [x] Adicionar aquecimento diário e misturar 1–2 objetos pessoais nas práticas.
- [x] Substituir números das subetapas por temas nomeados em toda a navegação.
- [x] Bloquear o tema seguinte após tropeços até uma rodada de confirmação com 100% sem ajuda.
- [x] Testar regras e fluxos novos no navegador e guardar as alterações.
- [x] Corrigir artigos e transcrições próximas de palavras curtas, com alternativas pessoais separadas por idioma.
- [x] Validar reconhecimento no aquecimento e nas lições com voz simulada e executar todos os 67 testes.
- [x] Tolerância fonética, jogos com curva fácil e revanche, botão Limpar erros, foto opcional, fim de lição suave.
- [x] Modo Diálogo com 4 cenários guiados por voz, sugestões, XP e progresso.
- [x] Diagnóstico fonético por sílaba com dicas nas lições, diálogos e revisão.
- [x] Repetição espaçada local e explicações "Porquê?" por regras, sem IA.
- [x] Missão inicial de vitória, espelho de voz, sons de conquista, combo de fala, tempo falado hoje, jogos casuais de 60s, tom caloroso.
- [x] Celebração ao fim de lições/vitórias com convite "mais 60 segundos" e frases acolhedoras.
- [x] Polimento: feedback sonoro/visual instantâneo em todos os exercícios e jogos, sensação de conquista contínua.
- [x] Integrar a arte oficial em três recortes transparentes, boas-vindas e livro B2 com vocabulário, notas locais e regras.
- [x] Mostrar o mentor nas práticas, combos, celebrações e revisão vazia; verificar em tema claro/escuro, celular e computador. Áudio verificado por chamada en-US, não por escuta real.

- [x] Manter todas as falas de acolhimento e orientação em português, aguardar o carregamento de vozes portuguesas e avisar quando não instaladas; testes e fluxo no navegador com áudio simulado em pt-PT/pt-BR.

## Administração
- [x] Resumos completos, tabela, pesquisa e filtros por país, Classe e atividade.
- [x] Acesso total liberado/gratuito com ação direta por aluno e proteção de administrador.
- [x] Registar acessos na nuvem sem alterar a sincronização do progresso.
- [x] Validar regras, segurança e fluxo do painel: 184 testes, liberação/revogação persistente e proteção contra promoção própria.
- [x] Manter acesso liberado apenas como marcação, sem bloquear prática gratuita.
- [x] Designar mozliberdadefinanceira@gmail.com como administrador — conta confirmada e papel admin atribuído em user_roles.

## Ducma008x
- [x] Automatizar fala, abertura do microfone, acertos e novas tentativas nas lições, com alternativas manuais e pausa.
- [x] Articular em 2D boca, olhos, cabeça, braços e pernas da arte oficial, junto ao microfone; movimento da boca acompanha eventos de fala, não fonemas individuais.
- [ ] Perfil/três quartos verdadeiro — aguarda vista oficial lateral ou modelo 3D; a imagem frontal atual não contém essa vista.
- [x] Validar turnos, recuperação, cancelamento e apresentação: 209 testes; lição autenticada completa com 32 respostas, vitória e progresso após recarregar, em voz simulada. Microfone/áudio em telefone físico não verificados; permissões e desbloqueio inicial do navegador continuam necessários.
- [x] Isolar progresso, objetos e cápsulas por conta e limpar dados no logout.
- [x] Reforçar campos obrigatórios do cadastro e destacar administração para administradores.
- [x] Simplificar o início e recolher a trilha completa numa consulta opcional.
- [x] Destacar a arte oficial de corpo inteiro no cadastro, boas-vindas e vitórias.
- [x] Testar isolamento e validar os fluxos no navegador: 198 testes; conta temporária, gravação sintética, persistência e limpeza no logout, link/painel de administrador e lição completa com progresso recuperado.
- [x] Dar ao NanoLingo espaço de respiro, fundo limpo e presença confiante sem alterar a arte oficial.
- [x] Mãos-livres por padrão: 1 toque para começar, microfone automático, feedback falado e avanço sozinho em lições, treinos, revisão, exames e diálogos.
- [x] Papel de administrador para mozliberdadefinanceira@gmail.com.
- [x] Guias falados nas telas principais com pausar/repetir.
- [x] Convidar amigos: código, link, copiar/partilhar e lista de convidados (pontos pausados).
- [x] Saudação do NanoLingo (balão + voz): primeiro acesso, regresso diário com progresso, regresso após dias ausente; pausar/fechar.

- [x] Lesson audio plays automatically on entry (no tap to hear, speak or continue); fully hands-free word → meaning → mic → praise → next
- [x] Fix stuck microphone (lease/busy) and mute speech (simpler tutor utterances)

## Definições e planos abertos
- [x] Mostrar Básico e Avançado abertos após a Classe 10, antes do idioma de apoio, com vantagens, preços e pagamento.
- [x] Remover o atalho separado “Planos e pagamento” das definições.
- [x] Substituir os controlos confusos por botões diretos para ativar/desativar a voz e as orientações faladas.
- [x] Verificar a página autenticada em celular e computador e executar os testes relevantes.

## Início automático das aulas
- [x] Verificar e corrigir a fala imediata da instrução, significado e pedido de repetição ao começar, mantendo o fluxo sem cliques.
- [x] Testar a sequência de áudio e microfone no navegador e executar os testes de voz; 264 testes passam.

## Hierarquia visual na tela de aprendizagem
- [x] Palavras em inglês e português como destaque absoluto (tipografia gigante), botão "Ouvir" compacto e discreto abaixo da palavra.
- [x] Bloco principal centrado vertical e horizontalmente, sem vazio entre cartões e a zona do microfone, equilibrado em celular e computador.
- [x] Verificar a tela autenticada em celular e computador e correr os testes da lição.
- [x] Cartões empilhados: inglês em cima, português embaixo, palavras grandes; botões de áudio de tamanho natural; conjunto centrado.

## Mentor de Bolso (didática)
- [x] Cenas práticas do dia a dia (cumprimentar alguém, trabalho, quotidiano) no lugar de frases soltas.
- [x] "Dica de ouro": uma única frase curta e direta (formal vs informal, proximidade).
- [x] Áudio claro com pronúncia nativa, com opção normal e lenta.
- [x] Prática ativa e dinâmica logo a seguir à dica.

## Pendente
- [ ] Passo "Agora diz o significado" não pôde ser aberto no browser de teste (sem microfone real no ambiente); layout verificado só por código, com a mesma regra de tamanho dos cartões principais.
- [x] Pedido de admin para ducma0019x@gmail.com cancelado pelo dono; manter apenas Moz Liberdade Financeira.
- [x] Voz pt consistente, microfone mais tolerante
- [x] Espaçamento do painel e Definições

## Primeiro acesso
- [x] Primeiro acesso mostra só o botão de começar a aprender; o resto aparece depois da primeira lição.

## Frases ligadas — atualização isolada
- [x] Acrescentar 108 frases ligadas aos 54 temas dos níveis 2 a 10, só com vocabulário ensinado na própria aula.
- [x] 140 testes de frases, currículo e narração passam; aula 2.2 autenticada concluída em 36 turnos no ecrã de telemóvel com voz simulada, frases finais nos dois sentidos e conclusão persistida. Voz e outros itens pendentes inalterados; teste antigo de teclado falha também isoladamente e fica fora desta atualização.

## Início por nível e promoção individual
- [x] Posicionar cada escolha de boas-vindas na lição 1.1, 1.5, 2.1 ou 4.1, abrir as anteriores para consulta e aplicar a degustação gratuita correta.
- [x] Sortear e fixar preços de 5 em 5 MT apenas para contas diretas, com cronómetro de 10 horas e preços normais após o fim.
- [x] Mostrar a promoção nos planos e no bloqueio, usar o preço individual no pagamento e explicar validade/upgrade nos cartões.
- [x] Testar regras de início, degustação e preço; cadastro público verificado em telemóvel sem erros. O teste antigo de teclado continua a falhar, sem alterações nesta atualização.
- [ ] Verificar cadastro → boas-vindas → lição/bloqueio → preço no pagamento com conta autenticada; bloqueado por duas falhas do serviço de contas temporárias (mint session/create test user).

## Acesso do administrador e voz humana
- [x] Liberar o plano Avançado e abrir todas as Classes para mozliberdadefinanceira@gmail.com, preservando o progresso das lições.
- [x] Priorizar os áudios humanos pré-gravados também em português, com alternativa apenas para textos sem gravação; 34 testes e reprodução real do MP3 verificados no navegador móvel.

## Pacote de nível, WhatsApp e gestão flexível
- [x] Conteúdo inicial de jogos e prática diária pela classe escolhida, sem objetos iniciais não praticados.
- [x] WhatsApp opcional no fim das boas-vindas, edição posterior e acompanhamento detalhado com mensagens editáveis no admin.
- [x] Pagamento negociado com comissão opcional, registros atômicos e acessos temporários ou por faixa de aulas.
- [x] 82 testes direcionados aprovados; cadastro/WhatsApp, jogo e aquecimento Classe 4, pagamento real de teste 100 MT sem comissão, degustação 7 dias e faixa 4.2–4.4 verificados no navegador autenticado em telemóvel e computador. A suíte geral aprovou 448 testes e manteve uma falha antiga de teclado em session.test.tsx, fora deste pacote.

## Página de venda NanoLingo
- [x] Criar página pública com vídeo, mascote original, ondas e contagem até 2027.
- [x] Mostrar preços administrativos MT/R$ por 90 dias e preservar convites/cadastro/login.
- [x] 11 testes passaram; página móvel/desktop sem overflow, vídeo automático, preços reais, convite, login e cadastro real verificados; aluno autenticado abre o painel.

## Proteção do código de convite
- [x] Preservar convite ao alternar login/cadastro e impedir edição de código recebido pelo link.
- [x] 14 testes passaram; alternância, recarregamento e cadastro real enviando código original verificados; entrada manual sem link preservada.

## Migração para este projeto
- [x] Código, páginas, banco, armazenamento, áudios e imagens recriados.
- [x] Conta do dono existente; papel admin atribuído nesta retoma.
- [ ] Reintroduzir dados de pagamento (M-Pesa, e-Mola, banco, Pix) em Administração › Pagamentos.
- [ ] Importar alunos/progresso antigos se forem exportados.

## Áudio gravado e aulas sem dados móveis
- [x] Atualização pedida pelo dono: Francisca nas 15 orientações e pacote offline preparado, sem novas gravações Sulafat; aluno autenticado confirmou os 329 ficheiros da 1ª Classe e dez novos áudios no cache, com Francisca reproduzida por Blob local sem internet. 61 testes passaram, um teste legado já suspenso; publicação/teste físico seguem separados abaixo.
- [x] Remover voz sintética e gravar abertura, transição, bandeiras e feedback; velocidades lentas usam áudio real com tom preservado.
- [x] Remover gravação/auto-confirmação offline obrigatória, preservando reconhecimento local quando disponível e teclado quando não existe.
- [x] Descarregar e conservar as 42 coleções (~216 MB) após cadastro/login, com retoma online; preparar página da primeira aula e mascote antes de abrir.
- [x] Manter guia legível em todas as etapas/exercícios com dicionário fonético para as dez classes.
- [x] Microfone manual por padrão, alternância automática; conta temporária abriu primeira aula só depois de desligar a rede, ouviu áudios locais a 0,6/0,78/1×, respondeu e avançou com reconhecimento simulado, sem síntese.
- [x] As 15 orientações adicionais usam Francisca (jogos, modo sem microfone, aquecimento, objetos e cápsulas): regravadas as dez que usavam Ava, conservadas cinco gravações Francisca aprovadas; textos de `src/lib/pending-audio-prompts.json` intactos, duas etiquetas de português e tempos reais de palavras.
- [ ] Verificar reconhecimento/qualidade auditiva em telefone físico e reabertura offline na versão publicada: ambiente disponível é pré-visualização sem worker, microfone de teste simulado.

## Origens dos anúncios e parceiros
- [x] Registar visitas anónimas por origem e parceiro; associar cadastro sem alterar autenticação.
- [x] Acrescentar links Meta/TikTok copiáveis e relatórios diários privados para parceiros e administrador.
- [x] 36 testes passaram; cadastro real Meta, deduplicação de recarga, saída TikTok, cópia dos links, bloqueio de leituras diretas e relatório admin negado ao parceiro; painel admin e parceiro verificados em computador e celular com contas de teste.
- [ ] Aplicar e verificar no domínio: depende de novo deploy Cloudflare; históricos anteriores não são recuperados.

## Nova sala de aula da 1ª Classe
- [x] Substituir apenas os 10 temas da 1ª Classe por abertura falada, explicação completa, prática guiada e provinha por imagens/significado sem ajuda.
- [x] Ensinar uso, comparações e conversas de todas as expressões; incluir o artigo "a" no tema Objetos e manter singular/uma ocorrência por cartão.
- [x] Exigir aprovação para abrir o próximo tema, recuperar apenas os erros e agendar revisão curta noutro dia.
- [x] Validar 512 testes, recuperação completa e primeira aula/revisão no navegador móvel.
- [x] Preparar o pacote offline das novas narrações: 512 trechos da 1ª Classe em 329 ficheiros deste projeto; download prioritário antes das coleções antigas, com retoma e reprodução local; testes de catálogo, downloads e geração do worker passaram.
- [ ] Publicar e verificar a reabertura offline no telefone instalado: depende de publicação e aparelho físico; a pré-visualização não regista o worker.

## Estúdio visual dos 10 temas da 1ª Classe
- [x] Aplicar a legenda profissional palavra a palavra, com destaques, posições por cena e botão ligar/desligar.
- [x] Criar cenários vetoriais leves, desenho com mão/caneta, personagens reativos e transições para todos os temas.
- [x] Manter abertura, explicação, prática, provinha, recuperação, revisão e microfone inalterados; não alterar vozes.
- [x] Testar sincronização, controlos, percurso completo e apresentação móvel/desktop; 523 testes passaram, sem overflow ou erros de página.

## Professor e repetição autónoma — 1ª Classe
- [x] Acrescentar truques de memória ilustrados e orientação de pronúncia americana a todas as expressões e ao artigo a, sem mudar o currículo nem os acessos.
- [x] Inserir repetição de 5/7 segundos sem microfone, com tic-tac e sinal neutro; conservar pausa, replay e modo offline.
- [x] 530 testes passaram (um teste do pacote de voz continua suspenso); testes finais dos controlos passaram. Conta autenticada verificou relógio, pausa/replay, passagem à prática e resposta correta com rede desligada, sem erros/overflow em celular e computador. Áudio simulado: qualidade auditiva/reconhecimento físico não verificados; gravações novas excluídas do pedido e deploy Cloudflare ainda necessário.

## Plano de vozes e sincronização
- [x] Gravar Ava no ensino da 1ª Classe (português -22%, inglês normal), Francisca nos elogios/feedback fora do ensino e preservar Jenny nas falas de parceiros de conversa.
- [x] Alinhar legendas aos tempos reais de cada palavra, cenas ao relógio da gravação e tradução à expressão falada; pausa/replay/offline preservados.
- [x] Completar 56 falas de aprendizagem antes ausentes, 30 versões das orientações pendentes e 6 versões de orientações adicionais de missão/reconhecimento. Restantes classes conservam as gravações existentes; migração geral delas para Ava não foi feita nesta etapa da 1ª Classe.
- [x] 1.130 trechos em 25 coleções, aproximadamente 51 MB com suplementos; 538 testes passaram, nenhum intervalo de legenda inválido. Conta autenticada reproduziu Ava real, pausa/replay, tradução de Hello, áudio em cache offline e missão concluída sem síntese do navegador. Qualidade auditiva em telefone físico não verificada; novo deploy Cloudflare necessário.

## Aula 1 Tema 1 (Cumprimentos) — voz Sulafat
- [x] Voz única Sulafat (pt e en) só no Tema 1
- [x] Pausas dentro das frases
- [x] Card de destaque só em espaço vazio
- [x] Explicações curtas; pronúncia só em palavras difíceis
- [x] Sem pedido de instalação na pré-visualização (só no site publicado)

## Cumprimentos — prática, exercício e provinha
- [x] Compactar somente o Tema 1 e manter textos e microfone visíveis sem rolagem desnecessária.
- [x] Manter português calmo e tocar o inglês da prática em velocidade natural na voz Sulafat.
- [x] Criar exercício obrigatório inglês→português e português→inglês, com instruções únicas, ajuda opcional e repetição dos erros.
- [x] Misturar direções e frases combinadas na provinha sem ajuda, conservando as falas longas atuais.
- [x] Mudar as boas-vindas para “professora” apenas no Tema 1 e gravar as novas falas na Sulafat.
- [x] Testar regras e percurso autenticado em telemóvel; 552 testes passam e os outros temas permanecem inalterados.
- [x] Bloquear totalmente a voz do navegador no Tema 1; usar somente gravações Sulafat, inclusive nas falas novas.

## Expandir o modelo aprovado para toda a 1ª Classe
- [x] Aplicar integralmente ao Tema 1.2 todas as regras do Tema 1.1: apresentação compacta, legendas, voz Sulafat do início ao fim, prática, exercício obrigatório e provinha só com áudio.
- [x] Concluir sem interrupção a gravação e ativação integral dos Temas 1.3–1.10 no modelo novo; não deixar nenhum tema no formato antigo nem com falas em falta. Confirmado na cópia: dez temas ativos, 512 falas Sulafat, nenhuma em falta.
- [x] Conservar o vocabulário e as explicações próprias de cada tema; acrescentar frases combinadas sem alterar as Classes 2–10 nem outras áreas do app.
- [x] Validar transcrições Sulafat restantes: os 313 ficheiros foram transcritos e comparados (300 ≥85%; 13 sinalizados, incluindo grafias de nomes, exemplos fonéticos e notas entre parênteses não faladas). Relatório em docs/validation/sulafat-class-one.md; 329 durações/limites válidos, nenhuma gravação nova.
- [ ] Confirmar por escuta humana as diferenças sinalizadas no relatório Sulafat (guias fonéticos, Obrigado/Obrigada, It, Rui e notas não faladas); a transcrição automática não decide se a gravação está errada.
- [x] Testar regras, percurso completo e apresentação móvel nos dez temas: 618 testes passam; aluno simulado concluiu os dez temas (apresentação → explicação → prática → exercício → provinha) em ecrã de telemóvel com áudio real, sem falhas de áudio nem erros. Publicação e qualidade auditiva em telefone físico ficam para depois.


## Cópia para o novo projeto
- [x] Conferir que todas as aulas vieram: 64 temas (10 na 1ª Classe, 6 em cada uma das Classes 2–10) abrem sem erros; 422 áudios/imagens presentes.
- [ ] Importar alunos/progresso do projeto antigo: aguarda exportação das tabelas.
- [x] Conta do dono existente; papel admin atribuído nesta retoma.

## Currículo v6 — Classes 13 a 15
- [x] Aulas das Classes 13 (13 aulas), 14 (9) e 15 (9) escritas a partir do documento e ativadas; 770 testes passam.
- [x] Percorrer aulas das Classes 13–15 na aplicação: 13.1–13.8 e 14.1–14.7 concluídas sem erros com aluno simulado (fala e voz do aparelho simuladas, ecrã de telemóvel); 13.9–13.13, 14.8–14.9 e as nove aulas da Classe 15 confirmadas como testadas pelo dono.
- [x] Faixas de habilidades 13–15 construídas: pronúncia, escuta, leitura, escrita, mediação e conversa; regras testadas e ecrãs percorridos.

## Currículo v6 — Classes 16 a 24
- [x] Escrever e ativar apenas as aulas dos temas do currículo v6, no formato da 1ª Classe, sem novas gravações: 81 aulas (16: 10; 17: 8; 18: 7; 19: 16; 20: 10; 21: 7; 22: 11; 23: 7; 24: 5).
- [x] Validar cobertura do documento e regras: 864 testes passam, um teste antigo suspenso; cada aula mapeada a tema, subdivisão, complementar ou conversa final do currículo.
- [x] Abrir as 81 aulas na aplicação com aluno de teste; verificar 24 classes/344 temas na página inicial e apresentação da aula 24.1 em telefone sem overflow.
- [x] Concluir uma aula por nova classe com fala simulada: 16.8, 17.2, 18.4, 19.7, 20.5, 21.3, 22.4, 23.5 e 24.3 passaram por explicação, prática, exercício e provinha até à conquista do tema, sem erros de página. Voz/microfone físicos não verificados.
- [x] Atualizar contagem de classes e temas: 24 classes, 344 temas; contagem derivada do conteúdo ativo.
- [x] Exame B2 e certificado implementados nesta atualização; habilidades 16–24 e espaço do projeto final construídos, com testes e ecrãs verificados.
- [ ] Exames C1/C2 e certificação desses níveis permanecem como estavam, por decisão do dono; entrega real do projeto e escutas completas de longa duração não foram verificadas.

## Currículo v6 — Faixas de habilidades das Classes 8 a 24
- [x] Criar a área de habilidades por classe, sem alterar as provinhas nem desbloquear exames ou certificação.
- [x] Leitura com toque na palavra e escrita corrigida nas Classes 8–24; formulário americano e mensagem curta na 8ª; formatos e extensões previstos no currículo nas restantes.
- [x] Escuta longa na 10ª; pronúncia, escuta, leitura e escrita nas 13ª–15ª; gravações humanas reais com fonte visível nas 16ª–24ª.
- [x] Conversa livre com correção a partir da 8ª e mediação progressiva da 10ª à 24ª, por voz ou teclado, sem pontuação de exame; nas Classes 16–24 o texto-fonte pode ser substituído pelo aluno.
- [x] Projeto final da 24ª: tema, fontes, relatório de 800–1.000 palavras, apresentação de 10 minutos e perguntas, sem certificação.
- [x] Guardar textos e correções no progresso da conta com união pela edição mais recente. Verificação de tipos original sem erros; nesta atualização 27 testes de habilidades passam e 83 ecrãs foram abertos com aluno simulado. Não publicado.

## Cópia para o projeto atual (11/12/2026)
- [x] Código, testes, notas e pendências copiados; base de dados recriada com as 13 migrações originais; armazenamento de comprovativos e imagens criado vazio.
- [x] 491 imagens/áudios copiados para este projeto com os mesmos endereços; 923 testes passam.
- [x] Papel admin atribuído à conta existente de mozliberdadefinanceira@gmail.com.
- [ ] Importar alunos, progresso e pagamentos antigos (precisa de exportação das tabelas do projeto original).

## Criação de conta (11/12/2026)
- [x] Verificado: falha porque o login por e-mail/senha está desligado neste projeto novo. Por pedido do dono, nada foi alterado (mudança feita foi desfeita).

## Pedidos de 11/12/2026 (tarde)
- [x] Ligar a criação de conta: login por e-mail e senha ativo, confirmação automática ligada, sem bloqueio de senhas vazadas (o app aceita qualquer senha).
- [x] 62 falas excluídas das Aulas 2–7 regravadas em Sulafat (retake-01..62), verificadas por transcrição e ligadas, inclusive offline.

## Admin, níveis e ponto de partida (11/12/2026)
- [x] Administrador: todas as classes, exames (todas as fases) e defesas abertos, incluindo repetir defesas e C1/C2.
- [x] Níveis A1–C2 em cartões, sempre recolhidos ao abrir; C1/C2 "Em breve" com cadeado para alunos; cartões de defesa e certificado com visual próprio.
- [x] 🐣/🐥 fazem o teste de nível; 🦅 a conversa de nível ao vivo; 🥚 começa na Classe 1.
- [x] "Já sabes isto? Faz o exame e avança" na classe atual, com nova tentativa após 24 horas.
- [ ] Experimentar a conversa de nível ao vivo num telemóvel (não testada por voz).

## Admin, exercícios diários e provinha dos temas (12/12/2026)
- [x] Corrigir o reconhecimento do admin na consulta partilhada e isolada por conta; tudo aberto, sem espera nem pagamento, incluindo C1/C2, mas sem emitir/mostrar certificado na conta de teste. Verificado com admin temporário: zero cadeados, aulas C1/C2 e defesa B1 abertas.
- [x] Substituir “Minhas Coisas” por exercícios diários apenas com conteúdo já aprendido; vazio antes de aprender e respostas/opções também limitadas ao conhecido. Exercício real concluído no navegador com 2 de 2.
- [x] Provinha no fim de cada tema: uma recuperação, 85% para passar, reprovação sem desbloquear o próximo tema e opções de recomeçar, adiar ou jogar; testes cobrem os dois formatos de aula e o fim depois da recuperação.
- [x] Manter C1/C2 “Em breve” para alunos, confirmado no navegador sem privilégios. Suite completa: 943 testes passam, 1 legado suspenso.

## Lista de atualizações — 12/12/2026
- [x] Professor obrigatório nas Classes 1–16: 70%, durações por classe, revisão local, repetição de 2 minutos, máximo 2 conversas/dia/classe e fechamento ao entrar no exame. Bloqueio e fechamento verificados com conta temporária; aprovação simulada apenas para verificar a entrada no exame.
- [x] Usar Lovable AI agora, conforme correção do dono; chave OpenAI própria fica para uma alteração futura.
- [x] Exercícios 1/2 completos em todas as Classes 1–16, 85%, formatos progressivos, correções sem ponto e bloqueio inclusive B1/B2.
- [x] Exames progressivos sem feedback imediato; partes por voz B1/B2 antes da defesa/certificado. C1/C2 continuam Em breve.
- [ ] Validar conversa audível completa e revisão/repetição com voz real: a chamada de teste criou a sessão, mas a mídia não conectou no sandbox. Os créditos terminaram antes da validação final; repetir no navegador do dono e concluir os testes gerais quando houver créditos.

## Compatibilidade Cloudflare — pedido Narciso013
- [x] Implementar encaminhamento de funções do app e voz ao Lovable Cloud sem exportar chaves privadas; 15 testes de transporte e chamadas nativas no navegador confirmam preservação de payload, bearer e rejeição de origem/ausência de sessão.
- [x] Implementar rota de áudios/imagens no domínio externo com URLs locais, Range e respostas completas para os caches/downloads existentes; testes de transporte e geração de sw.js/Workbox passam. Download no domínio real aguarda implantação.
- [x] Preparar build GitHub → Cloudflare e documentar em docs/cloudflare-hosting.md: compilação exportada sem .env/chaves privadas passou, gerou dist/server/wrangler.json e PWA; navegação e login após reload verificados no navegador; suite completa: 94 ficheiros, 1090 testes passam e 1 legado suspenso. Não publicado.
- [x] Domínio definitivo https://nanolingo.ducma.online registado; NANOLINGO_ALLOWED_ORIGINS cadastrado no Lovable Cloud sem publicar.
- [ ] Adicionar https://nanolingo.ducma.online/** aos Redirect URLs nas configurações de autenticação (não editável por ferramenta).
- [ ] Validação no domínio real: aguarda publicação autorizada do ponto de ligação Lovable e implantação no Cloudflare.

## Cinco melhorias — Narciso013
- [x] Preparação offline automática com progresso real e conclusão apenas após áudios, imagens e páginas guardadas; testes de falha e retomada passam.
- [x] Informação de progresso local/sincronizado e recuperação ao voltar online implementadas.
- [x] Pagamentos usam só os dados cadastrados pelo administrador; métodos sem número/titular ficam indisponíveis. Dados reais ainda não cadastrados.
- [x] Cartões claros e promoção MZ 150/250 MT por 24 horas desde a inscrição, com país original e preço protegidos no servidor.
- [x] Testes direcionados de preços, destinos, áudios, preparação offline e transporte Cloudflare passam; não publicado.
- [x] Verificação visual de promoção/cartões, jogos e inatividade; sincronização real offline → online → reload no navegador e testes de read/write falhados passam.
- [x] Produção Cloudflare local sem publicar: preparação até 100%, áudios/imagens/páginas guardados e Minijogos e aula 2.1 reabertos totalmente offline com conta mantida.
- [ ] Teste no domínio público/telefone físico: depende de autorização para publicação e implantação, não executadas.
- [ ] Cadastrar dados reais e preços normais na Administração › Pagamentos para permitir transferências e renovação.


## Retoma verificada — 12/12/2026 19:45
- [x] Promoção automática ligada no topo autenticado, inclusive durante boas-vindas; não reinicia o prazo.
- [x] Bloqueio de inatividade sem Shell/barras duplicadas; verificado no navegador.
- [x] Conta do dono com admin, confirmado em Cloud; dados de pagamentos continuam ausentes, sem valores fictícios cadastrados.
- [x] Exportação de produção sem chaves privadas gera sw.js/Workbox e Worker; teste local de instalação/reabertura offline passou. No teste local somente, RPCs são encaminhadas ao dev server porque o bridge não está publicado; isso não valida a ligação pública Cloudflare.
- [x] Suite completa nesta retoma: 97 ficheiros, 1.102 testes passaram e 1 legado suspenso.
- Permanecem bloqueados: telefone/microfone e voz Premium/defesas reais; publicação/redirect de login/domínio; dados reais de pagamento; exportação dos alunos antigos; arte lateral oficial; novas gravações não autorizadas. Pesquisa de notícias parada por decisão do dono.

## Oito atualizações do dono — 13/12/2026
- [x] Administração: papel do dono confirmado; seis áreas abertas; pesquisa, atribuição/revogação/reativação de acesso e rejeição de comprovativo fictício verificadas com conta temporária admin. Reativar não duplica prazo nem Lilas.
- [x] Oferta flutuante: cartão com 351 px de altura em ecrã 360×640, sem rolagem e com as ações visíveis.
- [x] Orientação: desbloqueio por toque completo, elogio iniciado no toque e botão de repetir; gravações de pergunta/elogio e primeira aula reproduzidas no navegador móvel.
- [x] Avaliação inicial: escolhas encaminham para exame/conversa; teste curto concluído e colocação retida. IA real recomendou Classe 1 ao iniciante e Classe 16 ao avançado; áudio da chamada iniciou e parou com microfone simulado.
- [x] Avisos: nova conta, comprovativo, exame, passagem, ranking e destaque gerados/verificados; deduplicação, leitura privada, reserva de envio e tentativa após falha cobertas.
- [x] Criar conta: avançou às perguntas em 0,48 s sem voltar ao país; recolha de visitas deixou de atrasar a entrada.
- [x] Login/país: seletor compacto, pré-seleção por região; mudar entre criar conta e entrar não reabre bandeiras.
- [x] Contadores: 3 avisos admin e 2 parceiro mostrados em vermelho; abrir cada lista zerou apenas o contador correspondente.
- [x] Verificação final: 1.152 testes passaram; 6 testes de integração privada/reativação passaram em execução separada, e 1 teste legado continua ignorado. Compilação sem erros.
- [x] Avisos, comprovativos e benefícios fictícios da verificação removidos; papel admin temporário retirado. Ficou apenas a conta criada pelo formulário de teste.
- [ ] Confirmação em Android físico e conversa completa com microfone real: depende do aparelho do dono; o navegador usa microfone simulado.
- [ ] Receção push com aplicação fechada e domínio Cloudflare: depende de publicação/implantação e ativação de notificações no aparelho. Não publicar sem autorização.
- [ ] Preços/contactos de pagamento e alunos antigos: dependem dos dados reais do dono/exportação; não foram inventados.

## Offline por nível — 14/12/2026
- [x] Não guardar aulas de C1/C2 (Em breve) na preparação offline.
- [x] Baixar por nível (A1, A2, B1, B2): por padrão o nível atual e o seguinte; botões para baixar mais níveis ou todos. Testado por testes; falta ver no site publicado (a prévia não prepara offline).

## Aplicativo leve na criação de conta — 14/12/2026 (interrompido: créditos terminaram)
- [x] Causa: o ficheiro da voz trazia 10,3 MB de catálogos Sulafat antes do primeiro ecrã, e o download offline (centenas de MB) arrancava no instante em que a conta era criada.
- [x] Catálogos das Classes 2–16 carregados à parte (`voice-curriculum.ts`); ficheiro da voz 10,3 → 2,2 MB. Offline só começa depois das perguntas de boas-vindas (`startup-load.ts`).
- [x] 1.183 testes passam; compilação sem erros.
- [ ] Falta ver no navegador: criar conta → perguntas → início → aula da Classe 4 com voz Sulafat. Não executado por falta de créditos.

## Offline no domínio Cloudflare — 15/12/2026
- [x] `sw.js` deixou de incluir `_worker.js/**` (ficheiros do servidor que o Cloudflare devolve como 404 e cancelavam a instalação offline); teste em `src/test/pwa-output.test.ts`.
- [ ] Dono: publicar, implantar no Cloudflare e confirmar no telemóvel que o app abre sem internet (o formato com `_worker.js` não se reproduz no empacotamento daqui).

## Quatro melhorias — 17/12/2026 (interrompido: créditos terminaram)
- [x] Plano Prémio (1 ano, 80 Lilas; MZ 549 MT, 497 MT nas primeiras 24 h; BR R$ 59,90 só Pix): banco de dados, planos, pagamento, administração (preço, Pix e QR do Prémio), página de vendas, pagamento manual. Comissão de parceiro definida em 275 MT / R$ 29,95 (metade do preço normal) — confirmar com o dono.
- [x] Cartão de promoção: depois de fechado não volta (oferta de 24 h) ou só volta 3 dias depois (cartão de preços normais); barra de promoção numa só linha no topo.
- [x] Tela inicial de quem ainda não começou: só o botão Começar, sem abas; aviso de download numa linha; tocar em Começar abre a tela completa para sempre.
- [ ] Nada disto foi visto no navegador nem coberto por testes novos; falta correr a suite completa e medir a tela inicial em 360×640.
- [ ] Microfone offline: NÃO feito. Só ficaram guardados os dois modelos de voz (inglês 41 MB, português 32 MB) em `src/assets/voice-models/` e instalado o pacote `vosk-browser`; falta o módulo que capta e reconhece a fala, ligá-lo a `listen()`, o download do modelo e o teste.
