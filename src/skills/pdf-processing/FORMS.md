# PDF Form Filling

## Overview

This guide covers filling interactive PDF forms programmatically.

## Using pypdf

```python
from pypdf import PdfReader, PdfWriter

def fill_form(input_path, output_path, data):
    reader = PdfReader(input_path)
    writer = PdfWriter()
    
    # Get form fields
    fields = reader.get_form_fields()
    
    # Fill fields with data
    for field_name, value in data.items():
        writer.update_page_form_field_values(
            reader.pages[0], 
            {field_name: value}
        )
    
    # Write output
    with open(output_path, "wb") as f:
        writer.write(f)
```

## Common issues

1. **Fields not found**: Use `get_form_fields()` to list available fields
2. **Read-only PDFs**: Some PDFs have security restrictions
3. **Flattened forms**: Non-interactive forms cannot be filled programmatically

## Example usage

```python
data = {
    "name": "John Doe",
    "email": "john@example.com",
    "date": "2026-02-19"
}

fill_form("template.pdf", "filled.pdf", data)
```
