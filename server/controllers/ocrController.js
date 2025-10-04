const axios = require("axios")
const FormData = require("form-data")
const fs = require("fs")

/**
 * @desc    Scan receipt using OCR
 * @route   POST /api/expenses/scan-receipt
 * @access  Private
 */
exports.scanReceipt = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" })
    }

    // For demonstration, we'll use OCR.space API (free tier available)
    // You can replace this with any OCR service like Google Vision, AWS Textract, etc.

    const formData = new FormData()
    formData.append("file", fs.createReadStream(req.file.path))
    formData.append("language", "eng")
    formData.append("isOverlayRequired", "false")
    formData.append("detectOrientation", "true")
    formData.append("scale", "true")
    formData.append("OCREngine", "2")

    // OCR.space API endpoint
    const ocrResponse = await axios.post("https://api.ocr.space/parse/image", formData, {
      headers: {
        ...formData.getHeaders(),
        apikey: process.env.OCR_API_KEY || "K87899142388957", // Free demo key
      },
    })

    // Clean up uploaded file
    fs.unlinkSync(req.file.path)

    if (ocrResponse.data.IsErroredOnProcessing) {
      return res.status(500).json({
        message: "OCR processing failed",
        error: ocrResponse.data.ErrorMessage,
      })
    }

    const extractedText = ocrResponse.data.ParsedResults[0].ParsedText

    // Parse the extracted text to find amount, date, and description
    const parsedData = parseReceiptText(extractedText)

    res.json({
      success: true,
      extractedText,
      parsedData,
    })
  } catch (error) {
    console.error("OCR Error:", error.message)

    // Clean up file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path)
    }

    res.status(500).json({
      message: "Failed to process receipt",
      error: error.message,
    })
  }
}

/**
 * Parse receipt text to extract structured data
 * This is a simple implementation - can be enhanced with ML/NLP
 */
function parseReceiptText(text) {
  const result = {
    amount: null,
    date: null,
    description: null,
    merchant: null,
  }

  // Extract amount (look for currency symbols and numbers)
  const amountPatterns = [
    /(?:total|amount|sum|subtotal)[:\s]*[$€£¥₹]?\s*(\d+[.,]\d{2})/i,
    /[$€£¥₹]\s*(\d+[.,]\d{2})/,
    /(\d+[.,]\d{2})\s*[$€£¥₹]/,
  ]

  for (const pattern of amountPatterns) {
    const match = text.match(pattern)
    if (match) {
      result.amount = Number.parseFloat(match[1].replace(",", "."))
      break
    }
  }

  // Extract date (various formats)
  const datePatterns = [
    /(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/,
    /(\d{4}[/-]\d{1,2}[/-]\d{1,2})/,
    /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{4})/i,
  ]

  for (const pattern of datePatterns) {
    const match = text.match(pattern)
    if (match) {
      result.date = match[1]
      break
    }
  }

  // Extract merchant name (usually at the top of receipt)
  const lines = text.split("\n").filter((line) => line.trim().length > 0)
  if (lines.length > 0) {
    // Take first non-empty line as potential merchant name
    result.merchant = lines[0].trim()
  }

  // Create description from merchant and items
  const descriptionLines = lines.slice(0, 3).join(" - ")
  result.description = descriptionLines.substring(0, 200) // Limit length

  return result
}
