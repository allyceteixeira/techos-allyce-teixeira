# Stack Tecnológica — TechOS

## 1. Tecnologias utilizadas

### Frontend
- **HTML5:** estruturação das páginas do sistema.
- **CSS3:** estilização e criação de layouts responsivos.
- **JavaScript:** interatividade, validações e comunicação com a API.

### Backend
- **Node.js:** ambiente de execução JavaScript no servidor.
- **Express:** framework utilizado para criação das rotas e serviços da API REST.
- **mysql2:** conexão e comunicação com o banco de dados MySQL.
- **jsonwebtoken:** geração e validação de tokens JWT.
- **bcryptjs:** criptografia de senhas por meio de hash.
- **dotenv:** gerenciamento de variáveis de ambiente.
- **cors:** configuração do compartilhamento de recursos entre origens.

### Banco de Dados
- **MySQL:** armazenamento e gerenciamento dos dados.
- **XAMPP:** ambiente local para execução do servidor MySQL.
- **MySQL Workbench:** ferramenta para administração e modelagem do banco de dados.

### Ferramentas de desenvolvimento
- **Visual Studio Code:** editor de código-fonte.
- **Git:** controle de versão.
- **GitHub:** hospedagem do repositório e gerenciamento do projeto.

## 2. Comparação entre Node.js e PHP

| Critério | Node.js | PHP |
|---|---|---|
| Linguagem | JavaScript | PHP |
| Execução | Orientada a eventos e assíncrona | Tradicionalmente baseada em requisições |
| API REST | Integração com Express | Integração com frameworks como Laravel |
| Integração com frontend | Utiliza JavaScript | Pode utilizar JavaScript separadamente |
| Banco de dados | Suporte ao MySQL por bibliotecas | Suporte ao MySQL por PDO e outras bibliotecas |
| Organização | Permite arquitetura MVC | Também permite arquitetura MVC |

## 3. Justificativa da escolha

A tecnologia escolhida para o desenvolvimento do TechOS foi Node.js com Express, utilizando JavaScript tanto no frontend quanto no backend.

A escolha foi realizada pelos seguintes motivos:

1. Permite utilizar a mesma linguagem de programação no frontend e no backend.
2. Possui arquitetura orientada a eventos e operações assíncronas, favorecendo a comunicação com a API.
3. Facilita a criação de APIs REST utilizando Express.
4. Possui integração com MySQL por meio da biblioteca mysql2.
5. Oferece bibliotecas para autenticação e segurança, como jsonwebtoken e bcryptjs.
6. Permite organizar o projeto utilizando arquitetura MVC.

## 4. Relação com os Requisitos Não Funcionais

A stack tecnológica contribui para o atendimento dos requisitos não funcionais definidos para o TechOS:

- **RNF01 — Desempenho:** utilização de operações assíncronas no Node.js.
- **RNF02 — Segurança:** utilização de bcryptjs para armazenamento seguro de senhas.
- **RNF03 — Autenticação:** utilização de jsonwebtoken para autenticação JWT.
- **RNF04 — Acessibilidade:** utilização de HTML semântico e CSS.
- **RNF05 — Compatibilidade:** utilização de CSS responsivo.
- **RNF06 — Confiabilidade:** utilização do MySQL para integridade e persistência dos dados.
- **RNF07 — Manutenibilidade:** organização do código seguindo o padrão MVC.
- **RNF08 — Portabilidade:** utilização de variáveis de ambiente com dotenv.

## 5. Conclusão

A escolha do Node.js, Express e MySQL atende às necessidades técnicas do projeto TechOS, oferecendo recursos para desenvolvimento de uma aplicação web organizada, segura, responsiva e preparada para futuras melhorias.