<!-- ExcelImport.vue -->

<script setup lang="ts">
import { ref } from 'vue'
import * as XLSX from 'xlsx'

const emit = defineEmits<{
  (e: 'import', data: any[]): void
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const isLoading = ref(false)

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  if (event.dataTransfer?.files && event.dataTransfer.files[0]) {
    handleFile(event.dataTransfer.files[0])
  }
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    handleFile(target.files[0])
  }
}

const handleFile = (file: File) => {
  const validTypes = [
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv',
  ]

  if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls|csv)$/)) {
    alert('نوع الملف غير مدعوم. يرجى تحميل ملف Excel أو CSV.')
    return
  }

  selectedFile.value = file
}

const processImport = async () => {
  if (!selectedFile.value) return

  isLoading.value = true

  try {
    const data = await readFile(selectedFile.value)
    emit('import', data)
  } catch (error) {
    console.error('Error processing file:', error)
    alert('فشل في معالجة الملف. يرجى التأكد من صحة formato الملف.')
  } finally {
    isLoading.value = false
  }
}

const readFile = (file: File): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = e.target?.result
        if (!data) throw new Error('Failed to read file')

        let jsonData: any[]

        if (file.name.endsWith('.csv')) {
          // Handle CSV file
          const csvData = data as string
          const lines = csvData.split('\n').filter((line) => line.trim())

          if (lines.length < 1) throw new Error('الملف لا يحتوي على بيانات')

          const headers = lines[0].split(',').map((h) => h.trim())
          jsonData = lines.slice(1).map((line) => {
            const values = line.split(',')
            const row: any = {}
            headers.forEach((header, index) => {
              row[header] = values[index] ? values[index].trim() : ''
            })
            return row
          })
        } else {
          // Handle Excel file
          const workbook = XLSX.read(data, { type: 'array' })
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
          jsonData = XLSX.utils.sheet_to_json(firstSheet)
        }

        resolve(jsonData)
      } catch (error) {
        reject(error)
      }
    }

    reader.onerror = () => {
      reject(new Error('حدث خطأ أثناء قراءة الملف.'))
    }

    if (file.name.endsWith('.csv')) {
      reader.readAsText(file)
    } else {
      reader.readAsArrayBuffer(file)
    }
  })
}

const removeFile = () => {
  selectedFile.value = null
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}
</script>

<template>
  <div class="bg-white p-4 rounded-lg border">
    <div class="flex items-center mb-4">
      <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-4 w-4 text-blue-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"
          />
        </svg>
      </div>
      <h2 class="text-lg font-semibold px-2">استيراد من ملف Excel/CSV</h2>
    </div>

    <div class="space-y-3">
      <!-- File Upload -->
      <div>
        <label class="block cursor-pointer">
          <div
            @dragover.prevent
            @drop="handleDrop"
            class="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors"
          >
            <input
              type="file"
              ref="fileInput"
              @change="handleFileSelect"
              accept=".xlsx,.xls,.csv"
              class="hidden"
            />
            <div class="space-y-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-8 w-8 mx-auto text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"
                />
              </svg>
              <p class="text-sm text-gray-600">انقر أو اسحب الملف إلى هنا</p>
              <p class="text-xs text-gray-500">XLSX, XLS, CSV</p>
            </div>
          </div>
        </label>

        <div
          v-if="selectedFile"
          class="mt-2 flex items-center justify-between bg-gray-50 p-2 rounded"
        >
          <div class="flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4 text-gray-500 mr-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <span class="text-sm font-medium">{{ selectedFile.name }}</span>
          </div>
          <button @click="removeFile" class="text-red-500 hover:text-red-700">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      </div>

      <!-- Import Button -->
      <button
        @click="processImport"
        :disabled="!selectedFile || isLoading"
        class="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span v-if="!isLoading">استيراد البيانات</span>
        <span v-else class="flex items-center justify-center">
          <svg
            class="animate-spin h-4 w-4 mr-2 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4"
            ></circle>
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          جاري الاستيراد...
        </span>
      </button>
    </div>
  </div>
</template>
