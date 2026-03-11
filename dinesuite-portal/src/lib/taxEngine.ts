type TaxInput = {
  baseAmount: number
  quantity: number

  productIsLiquor: boolean

  taxType: 'GST' | 'VAT' | 'NONE'
  gstIncluded?: boolean
  vatIncluded?: boolean

  gstRate?: number      // total GST rate (e.g. 5, 12, 18)
  vatRate?: number      // flat VAT rate (e.g. 20)
}

export function calculateTax(input: TaxInput) {
  const {
    baseAmount,
    quantity,
    productIsLiquor,
    taxType,
    gstIncluded = true,
    vatIncluded = true,
    gstRate = 0,
    vatRate = 0
  } = input

  const amount = baseAmount * quantity

  // ---------------------------
  // NO TAX
  // ---------------------------
  if (taxType === 'NONE') {
    return {
      taxableAmount: amount,
      taxAmount: 0,
      totalAmount: amount
    }
  }

  // ---------------------------
  // LIQUOR → VAT ONLY
  // ---------------------------
  if (productIsLiquor && taxType === 'VAT') {
    const rate = vatRate / 100

    if (vatIncluded) {
      const taxable = amount / (1 + rate)
      const tax = amount - taxable

      return {
        taxableAmount: round(taxable),
        taxAmount: round(tax),
        totalAmount: amount
      }
    } else {
      const tax = amount * rate
      return {
        taxableAmount: amount,
        taxAmount: round(tax),
        totalAmount: round(amount + tax)
      }
    }
  }

  // ---------------------------
  // FOOD → GST
  // ---------------------------
  if (taxType === 'GST') {
    const rate = gstRate / 100

    if (gstIncluded) {
      const taxable = amount / (1 + rate)
      const tax = amount - taxable

      return {
        taxableAmount: round(taxable),
        taxAmount: round(tax),
        totalAmount: amount
      }
    } else {
      const tax = amount * rate

      return {
        taxableAmount: amount,
        taxAmount: round(tax),
        totalAmount: round(amount + tax)
      }
    }
  }

  // SAFETY FALLBACK
  return {
    taxableAmount: amount,
    taxAmount: 0,
    totalAmount: amount
  }
}

function round(n: number) {
  return Math.round(n * 100) / 100
}