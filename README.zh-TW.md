# Hugo Desk

[English](README.md) · **繁體中文**

**在編輯器裡撰寫、整理和預覽 Hugo 內容。**

只看文章，不被網站的其他原始檔干擾；附件跟著文章放在一起；邊寫邊預覽。

[![Check](https://github.com/gene891212/hugo-desk/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/gene891212/hugo-desk/actions/workflows/ci.yml)
[![VS Code Marketplace](https://img.shields.io/badge/VS%20Code%20Marketplace-Hugo%20Desk-007ACC)](https://marketplace.visualstudio.com/items?itemName=gene891212.hugo-desk)
[![Open VSX version](https://img.shields.io/open-vsx/v/gene891212/hugo-desk?label=Open%20VSX)](https://open-vsx.org/extension/gene891212/hugo-desk)
[![Open VSX downloads](https://img.shields.io/open-vsx/dt/gene891212/hugo-desk?label=downloads)](https://open-vsx.org/extension/gene891212/hugo-desk)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE.txt)

![啟動 Hugo Server 後切換文章，本機預覽會跟著切換](media/demo.gif)

預覽會跟著你開啟的文章切換。示範使用
[Even 主題的 exampleSite](https://github.com/olOwOlo/hugo-theme-even/tree/master/exampleSite)。

![展開 page bundle 瀏覽三張原創插圖，預覽保持開啟](media/assets.gif)

圖片放在文章旁邊，預覽開著也能直接瀏覽。

[靜態截圖](media/screenshot.png) · [範例素材來源](media/ATTRIBUTION.md)

## 開始使用

1. 安裝 [Hugo](https://gohugo.io/installation/)；要用 Changes 檢視的話，也要安裝 Git。
2. 在 Extensions 搜尋 `gene891212.hugo-desk` 安裝，或用
   **Extensions → … → Install from VSIX…** 安裝 VSIX。
3. 開啟 Hugo 專案資料夾，並信任這個工作區。
4. 在活動列選擇 **Hugo Desk**。
5. 在 **Server** 點 **Start Hugo Server** 或 **Start Hugo Server with Drafts**。

需要 VS Code 1.90 以上。

## 功能

- **Content：** 瀏覽 `content/`，搜尋標題和路徑，依草稿、排程、已發布、最近修改或分類篩選。
- **Page bundle：** `index.md` 旁邊的附件會歸到 **Images** 或 **Assets** 底下。
- **新增文章：** **New File** 會用你的 archetype 執行 `hugo new`；**New Post Folder**
  會建立含 `index.md` 的 bundle。
- **檔案操作：** 重新命名、複製、剪下、貼上、拖曳移動，刪除會移到系統垃圾桶。移動時不會覆蓋檔案。
- **預覽：** 跟著目前的文章切換，不會搶走游標。網址由 Hugo 產生，所以 permalink、
  多語系和中文路徑都跟網站一致。
- **Changes：** 依文章分組顯示 Git 變更和最近的 commit。

狀態圖示依本機的 front matter 判斷：先看 **Draft**，`publishDate` 或 `date` 在未來的是
**Scheduled**，其餘是 **Published**。圖示不代表網站已經部署。

### Server

- **換 port：** 預設的 port 被占用時，**Use Another Port** 會改用空的 port 啟動 Hugo；
  **Use Existing** 會直接預覽那個 port 上已經在跑的服務，顯示為 **External (mode unknown)**。
- **執行中：** 點網址可以在瀏覽器開啟網站；用 **Stop Hugo Server** 旁邊的按鈕切換一般和草稿模式。
- **停止：** Hugo Desk 只會停止它自己啟動的 server。
- **重新載入編輯器：** 還在跑的 server 會自動接回，預覽也會繼續跟著文章。任何情況都不會自動啟動 server。

## 設定

| 設定 | 預設值 | 說明 |
| --- | --- | --- |
| `blogExplorer.hugoPath` | 空白 | Hugo 的完整路徑；空白時使用 PATH 裡的 `hugo`。只能在使用者設定中設定。 |
| `blogExplorer.serverPort` | `1313` | 新啟動的 server 優先使用的 port。 |
| `blogExplorer.disableFastRender` | `false` | 每次變更都重新建置整個網站。 |
| `blogExplorer.previewLocation` | `beside` | 預覽開在編輯器旁邊；`active` 則開在目前的群組。 |
| `blogExplorer.followActiveEditor` | `true` | 預覽開著時跟著目前的文章切換。 |
| `blogExplorer.newFileTemplate` | `true` | `.md` 檔用 `hugo new` 建立；`false` 會建立空白檔案。 |

server 相關的設定要停止再重新啟動 Hugo Server 才會生效。焦點在 Content 時，F2 重新命名、
Delete 刪除，Ctrl/Cmd+C/X/V 複製、剪下、貼上。

## 疑難排解

- **找不到 Hugo：** 點錯誤訊息裡的 **Set Hugo Path**，或設定 `blogExplorer.hugoPath`。
  - macOS：安裝 Hugo 後，用 Cmd+Q 完全結束編輯器再重新開啟。
  - Windows：請指向 `hugo.exe`，不要指向 `hugo.cmd` 這類包裝檔。
  - Linux 使用 Flatpak 版編輯器：把 Hugo 放在家目錄，再指向它。
- **建置錯誤：** 查看 Hugo 的 terminal，完整錯誤訊息在 **Output → Hugo Desk**。
- **偵測不到專案：** 第一個工作區資料夾的根目錄要有 `hugo.*` 或 `config.*` 檔案，以及
  `content/` 資料夾。目前不支援設定資料夾、巢狀根目錄、自訂 content 掛載和多個網站。
- **不支援的工作區：** 瀏覽器版 VS Code 和虛擬檔案系統無法使用，遠端主機尚未測試。

已在 Windows、macOS 和 Linux 的 [CI](https://github.com/gene891212/hugo-desk/actions/workflows/ci.yml)
上測試；macOS 和 Linux 的畫面尚未實際檢查。

[更新紀錄](CHANGELOG.md) · [參與貢獻](CONTRIBUTING.md) · [發布準備](RELEASING.md)

採用 MIT 授權，詳見 [LICENSE.txt](LICENSE.txt)。
