# 照護展期一覽

1. 解壓縮 ZIP。將解壓後的全部內容放在 GitHub 儲存庫的最上層，預設分支使用 `main`。請保留 `.github/workflows/pages.yml` 的路徑。
2. 到儲存庫的 **Settings → Pages → Source** 選 **GitHub Actions**。
3. 到 **Actions → 更新並發布展覽網站 → Run workflow**，啟動第一次更新與發布。完成後在 **Settings → Pages** 開啟網址。

若使用 GitHub 網頁上傳，請確認儲存庫裡看得到 `.github/workflows/pages.yml`。若該檔案未上傳，可用 **Add file → Create new file**，檔名輸入 `.github/workflows/pages.yml`，再貼上壓縮檔中同名檔案的內容。也可用 GitHub Desktop 將整個解壓資料夾加入儲存庫。

工作流程排定每天約台灣時間早上 6:23 檢查已接入的官方來源。GitHub 可能延後執行，公開儲存庫長期沒有活動時也可能停用排程。網站收錄 2026/12/08 至 2027/12/31 的展覽。根目錄的 index.html 可直接打開預覽。

如果只想發布固定版本，可在 Pages 選 **Deploy from a branch → main → / (root)**。此方式只使用已上傳的展覽資料。
