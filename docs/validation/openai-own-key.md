# OpenAI com chave própria — verificação de 13/12/2026

## Alterações

- OPENAI_API_KEY pedido e guardado pelo campo seguro; nunca incluído no código, navegador ou relatórios.
- Onze módulos de inferência migrados: correções de habilidades, exames, defesa de classe/nível, entrevistas, comprovativos de plano/Lilas, leitura, Teacher texto/voz/memória e os dois relays Live.
- Cliente oficial OpenAI, sem inferência via Lovable Gateway e sem fallback. Tipos do antigo protocolo Live permanecem como importações `type`, sem executar o SDK Gateway.
- Modelos existentes preservados, removendo apenas o prefixo `openai/`. Voz dinâmica do Teacher passa de Gemini para OpenAI TTS com coral/onyx; ficheiros de áudio e catálogos Sulafat não alterados.
- Live nativo `/v1/live/sessions` e sideband `/v1/live/sessions/{id}/attach`, conforme documentação e tipos do cliente OpenAI 7.74.0. Mantidos protocolo do aplicativo, tickets, autorização, avaliação server-owned, delegação, limites, heartbeat e drenagem de finalização. Browser não pode enviar comandos ao modelo pelo data channel.
- Erros do fornecedor sanitizados; sem cabeçalhos, credenciais ou mensagem bruta nos logs. Pedidos não são repetidos automaticamente.

## Verificações

- 1.171 testes passam, 7 ignorados (integrações opt-in e teste de plano de áudio legado).
- 77 testes focados passam novamente após a última revisão do adaptador; 14 novos casos cobrem chave ausente, prefixos, streaming, 401/402/403/404/429, sem fallback, fala dinâmica, transcrição, Live, replay, heartbeat, Stop e limpeza de criação cancelada.
- Compilação da plataforma sem erros.
- Consulta autenticada a `/v1/models`: apenas gpt-4o-mini listado. Consultas individuais a gpt-6-astra, gpt-6-luna, gpt-live-1.1, gpt-transcribe e gpt-4o-mini-tts devolveram 404. Isto não demonstra acesso a esses modelos.
- Exercício real no navegador com aluno temporário: Jogos → Desafio da leitura, nível 9 → leitura escrita → interpretação. A chamada autenticada tentou OpenAI; o servidor registou permission_denied. A página conservou a resposta, mostrou indisponibilidade e reativou o botão. Nenhum erro JavaScript.
- Nenhuma resposta bem-sucedida, transcrição, áudio dinâmico ou conversa Live confirmada com esta chave. Sem tentativas repetidas de geração após a negação.
- Áudios gravados sem alterações no diff.

## Reverificação após o dono libertar os modelos — 13/12/2026, 19:46 UTC

- Nenhuma alteração de código foi necessária: o aplicativo já usava OPENAI_API_KEY nos modelos registados.
- Pedido mínimo direto a cada modelo: responderam gpt-6-luna, gpt-6-astra, gpt-6-sol, gpt-5.6-luna/sol/terra, gpt-5.5, gpt-5.5-pro, gpt-5.4, gpt-5.4-mini/nano/pro, gpt-5.2, gpt-4o-mini, gpt-4o-mini-tts, gpt-transcribe, gpt-4o-transcribe e gpt-4o-mini-transcribe.
- Pelo adaptador do aplicativo (`openai.server.ts`): `streamResponse` concluiu com gpt-6-luna e gpt-6-astra; `generateSpeech` (coral) devolveu áudio; `transcribeAudio` (gpt-transcribe) transcreveu esse áudio corretamente.
- gpt-5, gpt-5-mini e gpt-5-nano estão descontinuados na OpenAI; o aplicativo não os usa.
- A chave não tem o âmbito `api.model.read` (listar modelos); o aplicativo não precisa dele.
- gpt-live-1.1 por confirmar: a OpenAI valida a oferta de áudio antes do modelo, por isso só uma conversa real com microfone o confirma. Imagens não testadas.

## Pendente do dono

- Abrir uma conversa por voz ao vivo no aplicativo para confirmar gpt-live-1.1.
- Publicar a mesma revisão no Lovable e no Cloudflare; nenhuma implantação feita. A chave só fica no Lovable Cloud.
