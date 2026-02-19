---
name: pdf-processing
description: Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction.
---

# PDF Processing

## Quick start

Use pdfplumber to extract text from PDFs:

```python
import pdfplumber

with pdfplumber.open("document.pdf") as pdf:
    text = pdf.pages[0].extract_text()
```

For advanced form filling, see [FORMS.md](FORMS.md).

## Workflows

### Extract text from all pages

```python
import pdfplumber

def extract_all_text(pdf_path):
    with pdfplumber.open(pdf_path) as pdf:
        full_text = ""
        for page in pdf.pages:
            full_text += page.extract_text()
    return full_text
```

### Extract tables

```python
import pdfplumber

def extract_tables(pdf_path):
    with pdfplumber.open(pdf_path) as pdf:
        tables = []
        for page in pdf.pages:
            tables.extend(page.extract_tables())
    return tables
```

## Best practices

1. Always close PDF files using context managers (`with` statement)
2. Check if pages exist before accessing them
3. Handle exceptions for corrupted or encrypted PDFs
4. Use `pdfplumber` for text extraction, `pypdf` for merging/splitting

## Related files

- [FORMS.md](FORMS.md) - Form filling guide
- [REFERENCE.md](REFERENCE.md) - API reference
- [scripts/extract_text.py](scripts/extract_text.py) - Text extraction utility
