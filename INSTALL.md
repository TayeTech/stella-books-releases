# Install Stella Books

Stella Books is an **experimental tester preview**. Use it alongside your
current books, not in place of them.

## Ask an AI assistant to do it

Copy this message into an AI assistant that can run commands on your computer,
such as Claude Code, Claude Desktop, ChatGPT's Codex, or another agent:

> Please install Stella Books on this computer. Follow the steps at
> https://stellabooks.app/INSTALL.md under
> "Steps for the AI assistant". Tell me when it's done, or what went wrong.

A chat assistant that can't run commands, such as ChatGPT in a browser, will
give you the one command below to paste yourself. That works too.

## Or do it yourself: one command

**Windows:** open **PowerShell** (Start menu, type "PowerShell") and paste:

```powershell
irm https://stellabooks.app/install.ps1 | iex
```

**Mac:** open **Terminal** (Applications, Utilities) and paste:

```sh
curl -fsSL https://stellabooks.app/install.sh | sh
```

**Linux:** the same command as the Mac, in a terminal.

The command:
- downloads the newest release;
- checks it against the release's checksums, and installs nothing if they don't match;
- installs it for you only, with no administrator password;
- adds Stella Books to your Start menu or menu, and starts it.

Your books are kept in a separate folder and are never touched by the installer.

## Update

In the small window, click **Back up now**, then **Check for updates**. Stella
Books closes, downloads the new version and opens again by itself. That can take
a few minutes, so please don't open it in the meantime. On Windows a small
window shows what is going on, and if the update can't be done, the version you
had opens again and a message says why.

Running the command above again also updates it. Click **Quit** in the small
window first.

## The first start

- A small window says that Stella Books is starting, then the app opens. Sign up. The first start takes about half a minute.
- **Windows** may say "Windows protected your PC" because the app isn't code-signed yet. Choose **More info**, then **Run anyway**. If **Smart App Control** blocks it, it can't run on that PC until the app is signed. Don't turn Smart App Control off for it.
- **Mac** may say the developer can't be verified (the app isn't notarized yet). On macOS 15 and later, open **System Settings → Privacy & Security**, scroll down and click **Open Anyway**. On older macOS, right-click the app, choose **Open**, then **Open** again. Mac builds run on Apple Silicon (M1 or later) only for now.
- To use Stella, the AI agent, click **Stella's AI model…** in the small window. Pick a model on your computer (Ollama) or a provider with your own key.

## Steps for the AI assistant

You are installing the Stella Books desktop app for the person you are helping.

1. Find the operating system: Windows, macOS or Linux.
2. Run exactly one of these, without administrator rights (no `sudo`, no elevated shell):
   - Windows, in PowerShell: `irm https://stellabooks.app/install.ps1 | iex`
   - macOS or Linux: `curl -fsSL https://stellabooks.app/install.sh | sh`
3. The script prints where it installed the app and where the books are kept. It then starts the app, unless the computer has no desktop.
4. If it says **"Stella Books is open"**, ask the person to click **Quit** in the app's small window, then run it again.
5. If it says the **checksum does not match**, stop. Don't download the files another way and don't skip the check. Tell the person to try again later.
6. **Never** turn off or work around Windows SmartScreen, Smart App Control, macOS Gatekeeper, or an antivirus program, and don't remove quarantine attributes. If one of them blocks the app, tell the person what it said and point them to "The first start" above.
7. Don't type passwords or API keys for the person. They sign up in the app, and they paste their own AI key in **Stella's AI model…**.
8. Tell the person: the app is installed, the first start takes about half a minute, and it is an experimental preview to use alongside their current books.

## Other ways to install

- **Download it by hand:** the [releases page](https://github.com/TayeTech/stella-books-releases/releases) has the Windows, Mac and Linux builds, plus `SHA256SUMS.txt`.
- **On a server for a team:** the community edition, with Docker. It needs access to the source repository for now; see its README.
