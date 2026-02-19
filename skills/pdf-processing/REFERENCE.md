# PDF Processing API Reference

## pdfplumber

### Installation

```bash
pip install pdfplumber
```

### Key Classes

#### `pdfplumber.open(path)`

Opens a PDF file. Returns a `Pdf` object.

```python
with pdfplumber.open("document.pdf") as pdf:
    # work with pdf
```

#### `Pdf.pages`

List of page objects.

```python
for page in pdf.pages:
    text = page.extract_text()
```

#### `Page.extract_text()`

Extracts text from a page.

#### `Page.extract_tables()`

Extracts tables from a page as list of lists.

```python
tables = page.extract_tables()
for table in tables:
    for row in table:
        print(row)
```

## pypdf

### Installation

```bash
pip install pypdf
```

### Key Functions

#### `PdfReader.get_form_fields()`

Returns dictionary of form fields and their current values.

#### `PdfWriter.update_page_form_field_values()`

Fills form fields with provided values.
