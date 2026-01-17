# Como Gerar o APK do Gestor Elétrico (Manual)

Este guia explica como transformar o projeto em um aplicativo Android (.apk) que você pode instalar em qualquer celular.

## Pré-requisitos

Você precisa ter o **Android Studio** instalado. Se não tiver, baixe aqui: [Developer Android](https://developer.android.com/studio).
*   **Importante:** Escolha a versão **Instalador (.exe)** (Recomendado), pois ela configura tudo automaticamente. A versão portable/zip exige configuração manual complexa.
*   Durante a instalação, na tela "Install Type", escolha **Standard** e aceite todas as outras opções padrão (SDKs, Virtual Device, etc).

## Passo 1: Abrir o Projeto no Android Studio

1.  Abra o **Android Studio**.
2.  Clique em **Open**.
3.  Navegue até a pasta do seu projeto: `C:\Users\Gustavo\Downloads\gestor-elétrico-notion`.
4.  Selecione a pasta **`android`** que está lá dentro (não a pasta raiz, selecione a pasta `android`).
5.  Clique em **OK**.
6.  Aguarde o Android Studio "sincronizar" (Sync) o projeto. Isso pode demorar uns minutos na primeira vez enquanto ele baixa as dependências do Gradle. Olhe a barra de status no fundo da janela.

## Passo 2: Gerar o APK

### Opção Mais Fácil (Se não encontrar o menu)
1.  Aperte a tecla **Shift** duas vezes rápido (`Shift` + `Shift`) no seu teclado.
2.  Vai abrir uma barra de pesquisa no meio da tela.
3.  Digite: `Build APK` ou `Generate APK`.
4.  Clique na opção **Generate APKs** (ou "Build APK(s)").
5.  **Importante:** Se abrir uma janelinha perguntando "Android App Bundle" ou "APK", selecione **APK** e clique em Next.

### Opção pelo Menu
1.  **Atenção:** Se você estiver com o visual novo do Android Studio (opções escondidas), clique no **Menu de Hamburguer** (três risquinhos `≡`) no canto **SUPERIOR ESQUERDO**.
    *   *Nota:* O que você viu é o menu "File" (Arquivo). Procure na lista principal onde diz **Build** (geralmente está mais para baixo).
2.  Vá em **Build** > **Build Bundle(s) / APK(s)** > **Build APK(s)**.
    *   *(Nota: "Build Bundle" é para publicar na Play Store. "Build APK" é para instalar direto no celular).*
2.  Aguarde o processo terminar. Vai aparecer uma notificação no canto inferior direito: *"APK(s) generated successfully"*.
3.  Clique no link **locate** que aparece nessa notificação.
    *   Se perder a notificação, o arquivo fica em: `gestor-eletrico-notion\android\app\build\outputs\apk\debug\app-debug.apk`.

## Passo 3: Instalar no Celular

1.  Copie esse arquivo `app-debug.apk` e mande para o seu celular (via WhatsApp, USB ou Google Drive).
2.  No celular, clique para abrir o arquivo.
3.  O Android vai perguntar se você confia na fonte. Diga que sim.
4.  Pronto! O aplicativo será instalado com o nome "Gestor Elétrico" (ou o nome definido no projeto).

## Dicas Extras

*   **Atualizações:** Se você mudar algo no código do site (React), você precisa rodar estes comandos no terminal do VS Code antes de gerar um novo APK:
    ```bash
    npm run build
    npx cap sync
    ```
    Depois, é só clicar em "Build APK" no Android Studio de novo.

*   **Ícone do App:** Para mudar o ícone, você deve substituir as imagens na pasta `android/app/src/main/res/mipmap...`. O Android Studio tem uma ferramenta chamada "Image Asset Studio" (clique com botão direito na pasta `res` > New > Image Asset) que facilita muito isso.
