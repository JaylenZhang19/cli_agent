#!/usr/bin/env python3
"""
Extract text from a PDF file.

Usage:
    python extract_text.py <pdf_path> [output_path]

Arguments:
    pdf_path      Path to the PDF file
    output_path   Optional output file path (defaults to stdout)
"""

import sys
import pdfplumber


def extract_text(pdf_path: str) -> str:
    """Extract all text from a PDF file."""
    with pdfplumber.open(pdf_path) as pdf:
        full_text = ""
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                full_text += text + "\n\n"
        return full_text


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python extract_text.py <pdf_path> [output_path]")
        sys.exit(1)

    pdf_path = sys.argv[1]
    output_path = sys.argv[2] if len(sys.argv) > 2 else None

    try:
        text = extract_text(pdf_path)
        
        if output_path:
            with open(output_path, "w") as f:
                f.write(text)
            print(f"Text extracted to {output_path}")
        else:
            print(text)
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)
