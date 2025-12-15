const fs = require("fs-extra");
const path = require("path");
const dicomParser = require("dicom-parser");

// === 設定 ===
const INPUT_DIR = "./IMAGES";
const OUTPUT_DIR = "./ANONYMIZED_IMAGES";

// 匿名化するDICOMタグのリスト
const TAGS_TO_ANONYMIZE = [
    'x00100010', // PatientName
    'x00100020', // PatientID
    'x00100030', // PatientBirthDate
    'x00100040', // PatientSex
    'x00101010', // PatientAge
    'x00101030', // PatientWeight
    'x00080080', // InstitutionName
    'x00080081', // InstitutionAddress
    'x00080090', // ReferringPhysicianName
    'x00081030', // StudyDescription
    'x00081070', // OperatorsName
    'x00081040', // InstitutionalDepartmentName
];

// 再帰処理
async function processDirectory(inputPath: string, outputPath: string) {
  const items = await fs.readdir(inputPath, { withFileTypes: true });

  for (const item of items) {
    const inputItemPath = path.join(inputPath, item.name);
    const outputItemPath = path.join(outputPath, item.name);

    if (item.isDirectory()) {
      await fs.ensureDir(outputItemPath);
      await processDirectory(inputItemPath, outputItemPath);
    } else {
      if (item.name === '.DS_Store') {
        continue;
      }
      try {
        await processFile(inputItemPath, outputItemPath);
      } catch (err) {
        const fileName = path.basename(inputItemPath);
        let msg = "Unknown";
        if (err instanceof Error) msg = err.message;
        console.error(`[FATAL] Processing Error: ${fileName}:`, msg);
        fs.writeFileSync(outputItemPath + "_error.txt", `Fatal Error: ${msg}`);
      }
    }
  }
}

async function processFile(inputFilePath: string, outputFilePath: string) {
  const fileName = path.basename(inputFilePath);
  const fileBuffer = fs.readFileSync(inputFilePath);

  // 出力用のバッファをコピーして作成
  const anonymizedBuffer = Buffer.from(fileBuffer);

  try {
    const dataSet = dicomParser.parseDicom(fileBuffer);

    // 匿名化リストにあるタグをループ
    for (const tag of TAGS_TO_ANONYMIZE) {
      const element = dataSet.elements[tag];

      // タグが存在すれば、その値の部分をスペースで上書き
      if (element) {
        const offset = element.dataOffset;
        const length = element.length;
        for (let i = 0; i < length; i++) {
          anonymizedBuffer[offset + i] = 0x20; // 0x20はASCIIのスペース
        }
      }
    }
    
    // 奇数グループのプライベートタグを削除（より安全な方法）
    Object.keys(dataSet.elements).forEach(tag => {
        const element = dataSet.elements[tag];
        const group = parseInt(tag.substring(1, 5), 16);
        if (group % 2 !== 0) { // 奇数グループはプライベート
            const offset = element.dataOffset - 8; // タグ、VR、レングスを含めた開始位置
            const totalLength = 8 + element.length;
            // プライベートタグ全体を0で上書き（削除の代わりに）
            for (let i = 0; i < totalLength; i++) {
                if (offset + i < anonymizedBuffer.length) {
                    anonymizedBuffer[offset + i] = 0x00;
                }
            }
        }
    });


    fs.writeFileSync(outputFilePath, anonymizedBuffer);
    console.log(`[OK] Saved: ${fileName}`);

  } catch (err) {
    let msg = "Unknown";
    if (err instanceof Error) msg = err.message;
    console.error(`[ERROR] Write Failed: ${fileName} -> ${msg}`);
    fs.writeFileSync(outputFilePath + "_error.txt", `Error writing DICOM: ${msg}`);
  }
}

// 実行
(async () => {
  console.log("処理を開始します...");
  await fs.ensureDir(OUTPUT_DIR);
  await processDirectory(INPUT_DIR, OUTPUT_DIR);
  console.log("完了しました。");
})();
