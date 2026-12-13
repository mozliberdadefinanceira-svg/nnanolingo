# NanoLingo no Cloudflare — mesmo Lovable Cloud

> Cópia de 13/12/2026: `CLOUD_PUBLIC.origin` e as configurações públicas apontam para o Lovable Cloud **desta cópia**, não para o projeto original. `NANOLINGO_ALLOWED_ORIGINS=https://nanolingo.ducma.online` foi cadastrado nesta cópia. Falta publicar aqui, acrescentar o domínio aos Redirect URLs e implantar no Cloudflare a partir do repositório desta cópia.

## O que esta alteração faz

O Cloudflare serve o aplicativo. As tabelas, contas, progresso sincronizado, comprovativos e carteiras continuam no **mesmo Lovable Cloud**, sem exportação ou segunda base de dados. As chamadas do Teacher (texto, áudio Económico e Premium), professor de classe, exames, defesa, leitura com IA, comprovativos e administração são encaminhadas ao aplicativo alojado no Lovable. A autorização e as transações continuam nos mesmos handlers e tabelas.

As URLs `/__l5e/assets-v1/...` continuam locais para o navegador: o servidor Cloudflare obtém os ficheiros públicos do Lovable. Isto mantém os downloads, os sprites de áudio, o suporte a Range, as personagens da defesa e os caches offline existentes. Não adiciona novas regras de instalação, de progresso nem de pagamento.

## Antes de utilizar em produção

1. Publicar **esta revisão** no Lovable, quando o dono autorizar. O endereço estável usado pelo código é o do próprio projeto (`CLOUD_PUBLIC.origin`). O GitHub não publica o código no Lovable. Sem este passo, o novo ponto de ligação não existe no link público.
2. O domínio definido pelo dono é **https://nanolingo.ducma.online**. `NANOLINGO_ALLOWED_ORIGINS=https://nanolingo.ducma.online` já foi cadastrado no **Lovable Cloud**; a prévia recebe a configuração agora e o link público recebe-a na próxima publicação. Não autorizar domínios alternativos nem usar `*` sem um pedido do dono.
3. Acrescentar `https://nanolingo.ducma.online/**` aos **Redirect URLs** das configurações de autenticação do Lovable Cloud. Esse passo ainda precisa de ser feito nas configurações de autenticação: não há ferramenta para editar essa lista. Isso permite os retornos de e-mail; o login por senha continua a usar o domínio atual. Não substituir os endereços Lovable.
4. Ligar o GitHub ao Cloudflare e implantar **a mesma revisão**. Não servir apenas ficheiros estáticos: o aplicativo precisa do Worker para os pedidos protegidos e os WebSockets. Na integração Workers Builds usar Node 22, instalar com `bun install --frozen-lockfile` e construir com `bun run build`. Na compilação verificada, Nitro gerou `dist/server/wrangler.json`, `dist/client/sw.js` e `dist/client/workbox-*.js`. Usar `npx nitro deploy --prebuilt` como comando de implantação ou o ficheiro Wrangler gerado, em vez de uma configuração que sirva apenas HTML. Nenhum desses comandos de implantação foi executado aqui.
5. No Cloudflare, **não cadastrar** `LOVABLE_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, senha do banco ou qualquer chave privada. As configurações públicas do mesmo projeto são incorporadas no build. Opcionalmente, definir `NANOLINGO_HOSTING=cloudflare`; o código também reconhece automaticamente um domínio externo. `NANOLINGO_CLOUD_ORIGIN` só deve mudar se mudar o endereço Lovable do **mesmo aplicativo**, nunca para uma API de terceiros.
6. Se ligar deploy automático do GitHub, os commits passam a poder implantar no Cloudflare. Ativar essa automação só quando estiver pronto; esta alteração não publicou nem implantou em nenhum dos dois serviços.

## Login e offline

O login por senha, o refresh e a persistência já existentes continuam na conta original. O armazenamento do navegador é separado por domínio: a primeira visita ao Cloudflare exige login e descarregar novamente os áudios. Não é possível transferir automaticamente a sessão/cache do domínio Lovable para outro domínio. O progresso sincronizado continua na mesma conta; o que estiver apenas no dispositivo antigo deve ser sincronizado lá antes de mudar. Os caches existentes funcionam depois de um download bem-sucedido no domínio novo; IA e operações administrativas continuam a exigir internet.

## Verificação obrigatória no domínio real

- Abrir `/api/public/cloud/status` no endereço Lovable e confirmar protocolo `1`.
- Criar/login numa conta normal no Cloudflare, atualizar, fechar/reabrir; confirmar a mesma conta e progresso. Testar também um link real de e-mail.
- Teacher texto e Económico: resposta, áudio e cobrança só depois do sucesso; Premium e defesa: iniciar, ligar mídia, terminar e guardar resultado. Conferir microfone num telefone real.
- Professor de classe, exames e leitura: iniciar e terminar tentativas; nenhuma cobrança de Lilas fora do Teacher.
- Comprovativos, carteira e aprovação administrativa: usar conta administrativa real com permissões e confirmar acesso/comissões; aluno sem papel não pode chamar administração diretamente.
- Descarregar uma aula, verificar áudio e personagem, desligar internet e reabrir a aula; procurar `sw.js` e o ficheiro Workbox na saída do build.
- Repetir os fluxos no link Lovable para confirmar que continuam iguais.

## Segurança e limites

O transporte não aceita URL/modelo/SQL arbitrários, não copia cookies Lovable para o domínio externo, não confia em identidade/roles enviados pelo navegador e não reenvia automaticamente operações pagas. O token do aluno segue apenas para o host Lovable configurado; o handler original verifica-o e aplica as políticas. As respostas protegidas não são cacheadas. Um erro de ligação mantém a mensagem de atualização, sem revelar chaves ou motivos internos.

As funções nativas TanStack têm contratos de uma revisão de código, não uma API pública permanente. Desplegar revisões diferentes pode quebrar chamadas; publicar a atualização Lovable antes de implantar a revisão correspondente no Cloudflare. O novo transporte não remove limites de duração, créditos ou armazenamento dos serviços.


## Verificação local sem publicar — 12/12/2026

A exportação de produção gerou `dist/client/sw.js`, Workbox e `dist/server/wrangler.json`, sem chaves privadas. A cópia executada localmente no Wrangler mostrou preparação com percentagem real até 100%, guardou páginas, áudios e arte, e reabriu Minijogos e a aula 2.1 sem internet mantendo a conta. Os RPCs do teste foram ligados ao servidor de desenvolvimento, pois o bridge público continua não publicado; não é uma validação da ligação de IAs/administração no domínio final. Os 37 lotes de gravação das Classes 2–7 tocaram online e por Blob do cache com a internet desligada.

O comando `vite preview` desta exportação recusou o formato de entrada; o teste usou `wrangler dev --config dist/server/wrangler.json --local --compatibility-flags nodejs_compat`. Nenhuma implantação foi executada.

## IA com chave própria OpenAI — 13/12/2026

Todas as inferências do aplicativo passam agora pelo cliente oficial OpenAI com `OPENAI_API_KEY`, guardado como segredo do projeto no Lovable Cloud. Não há fallback para o Lovable AI. Os handlers e a ponte Cloudflare continuam os mesmos: publicar esta revisão aqui e implantar a mesma revisão no Cloudflare; não copiar a chave para o navegador nem para variáveis `VITE_*`. A chave não é necessária no Worker externo, que encaminha os pedidos protegidos ao Cloud.

As seleções existentes são preservadas como IDs nativos sem `openai/`: `gpt-6-astra`, `gpt-6-luna`, `gpt-live-1.1` e `gpt-transcribe`. A voz dinâmica do Teacher deixa Gemini e usa o endpoint de áudio OpenAI (`gpt-4o-mini-tts`, coral/onyx); isto não altera os ficheiros Sulafat nem outros áudios gravados. A consulta com a chave do dono listou somente `gpt-4o-mini`; consultas aos cinco modelos acima devolveram 404 e o pedido real de interpretação recebeu negação de acesso. A substituição dos modelos de texto espera a escolha do dono; voz dinâmica/Live/transcrição exigem acesso OpenAI aos modelos respetivos. Nenhuma resposta bem-sucedida foi confirmada com esta chave.
