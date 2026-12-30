#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
[LEGADO] Script: embed_images_html.py
AVISO: Mantido apenas como referência histórica para eventual migração/extração.
Novas aulas e refatorações do Sci-Nogueira NÃO devem embutir imagens em Base64 no HTML;
use arquivos otimizados (WebP/SVG) em `img/` dentro da pasta da aula.

Descrição original: Converte todas as imagens locais referenciadas em tags <img> de um
arquivo HTML em Base64, inserindo o repositório de dados no FINAL do arquivo
(logo antes de </body>) para não poluir o código HTML intermediário.
"""

import sys
import os
import re
import base64
import mimetypes
import shutil
import json

def get_mime_type(file_path):
    mime_type, _ = mimetypes.guess_type(file_path)
    if not mime_type:
        ext = os.path.splitext(file_path)[1].lower().replace('.', '')
        mime_map = {
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'svg': 'image/svg+xml',
            'webp': 'image/webp',
            'gif': 'image/gif',
            'ico': 'image/x-icon',
            'avif': 'image/avif'
        }
        mime_type = mime_map.get(ext, 'image/png')
    return mime_type

def convert_file_to_base64_uri(file_path):
    mime = get_mime_type(file_path)
    with open(file_path, 'rb') as f:
        data = f.read()
    b64 = base64.b64encode(data).decode('utf-8')
    return f"data:{mime};base64,{b64}"

def process_html(html_path, separate_js=False):
    if not os.path.isfile(html_path):
        print(f"Erro: Arquivo '{html_path}' não encontrado.")
        return False

    html_dir = os.path.abspath(os.path.dirname(html_path))
    backup_path = f"{html_path}.bak"

    # Cria backup de segurança se não existir
    if not os.path.exists(backup_path):
        shutil.copy2(html_path, backup_path)
        print(f"[OK] Backup de segurança criado em: {backup_path}")
    else:
        print(f"[INFO] Backup existente mantido em: {backup_path}")

    with open(html_path, 'r', encoding='utf-8') as f:
        html_content = f.read()

    # Encontra todas as tags <img ... src="..." ...>
    img_tag_pattern = re.compile(r'(<img\b[^>]*?\bsrc=)(["\'])(.*?)\2([^>]*?>)', re.IGNORECASE | re.DOTALL)
    
    unique_images = {}
    missing_files = []

    def scan_img(match):
        src = match.group(3)
        # Ignora URLs externas ou já convertidas para base64
        if src.startswith(('http://', 'https://', '//', 'data:')):
            return
        
        full_path = os.path.normpath(os.path.join(html_dir, src))
        if os.path.isfile(full_path):
            if src not in unique_images:
                unique_images[src] = full_path
        else:
            missing_files.append((src, full_path))

    for m in img_tag_pattern.finditer(html_content):
        scan_img(m)

    if missing_files:
        print("\n[AVISO] As seguintes imagens não foram encontradas localmente:")
        for src, fp in missing_files:
            print(f"  - {src} -> {fp}")

    if not unique_images:
        print("\nNenhuma imagem local para converter.")
        return False

    print(f"\n[1/3] Convertendo {len(unique_images)} imagens para Base64...")
    base64_data = {}
    total_original_bytes = 0
    total_b64_bytes = 0

    for idx, (rel_path, abs_path) in enumerate(unique_images.items(), 1):
        orig_size = os.path.getsize(abs_path)
        total_original_bytes += orig_size
        uri = convert_file_to_base64_uri(abs_path)
        base64_data[rel_path] = uri
        b64_size = len(uri)
        total_b64_bytes += b64_size
        print(f"  ({idx}/{len(unique_images)}) {rel_path} -> {orig_size / 1024:.1f} KB (Base64: {b64_size / 1024:.1f} KB)")

    print(f"\n[2/3] Atualizando as tags <img> no código HTML...")
    # Substitui src="caminho" por data-base64-src="caminho"
    # Adiciona placeholder transparente leve para evitar ícone quebrado antes do JS rodar
    placeholder = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3C/svg%3E"

    def replace_img_tag(match):
        prefix = match.group(1) # <img ... src=
        quote = match.group(2)
        src = match.group(3)
        suffix = match.group(4)
        tag_full = match.group(0)

        if src in base64_data:
            # Substitui 'src="origem"' por 'src="placeholder" data-base64-src="origem"'
            # Ou mantém limpo apenas data-base64-src
            new_tag = re.sub(
                r'\bsrc=(["\'])' + re.escape(src) + r'\1',
                f'src="{placeholder}" data-base64-src="{src}"',
                tag_full,
                count=1
            )
            return new_tag
        return tag_full

    modified_html = img_tag_pattern.sub(replace_img_tag, html_content)

    print(f"[3/3] Inserindo o repositório de dados Base64 no final do arquivo...")
    # Remove bloco de injeção anterior caso já tenha sido rodado antes
    modified_html = re.sub(
        r'\n?\s*<!-- === EMBEDDED_IMAGES_START === -->.*?<!-- === EMBEDDED_IMAGES_END === -->\n?',
        '',
        modified_html,
        flags=re.DOTALL
    )

    json_images = json.dumps(base64_data, indent=2, ensure_ascii=False)

    if separate_js:
        js_filename = "embedded_images.js"
        js_path = os.path.join(html_dir, js_filename)
        js_code = (
            "// Repositório de imagens Base64 gerado automaticamente\n"
            f"window.BIO_EMBEDDED_IMAGES = {json_images};\n\n"
            "(function() {\n"
            "  function applyBase64Images() {\n"
            "    var imgs = document.querySelectorAll('img[data-base64-src]');\n"
            "    for (var i = 0; i < imgs.length; i++) {\n"
            "      var key = imgs[i].getAttribute('data-base64-src');\n"
            "      if (window.BIO_EMBEDDED_IMAGES && window.BIO_EMBEDDED_IMAGES[key]) {\n"
            "        imgs[i].src = window.BIO_EMBEDDED_IMAGES[key];\n"
            "      }\n"
            "    }\n"
            "  }\n"
            "  if (document.readyState === 'loading') {\n"
            "    document.addEventListener('DOMContentLoaded', applyBase64Images);\n"
            "  } else {\n"
            "    applyBase64Images();\n"
            "  }\n"
            "})();\n"
        )
        with open(js_path, 'w', encoding='utf-8') as f:
            f.write(js_code)
        print(f"[OK] Arquivo JavaScript separado criado: {js_path}")

        injection_block = (
            "\n  <!-- === EMBEDDED_IMAGES_START === -->\n"
            f'  <script src="{js_filename}"></script>\n'
            "  <!-- === EMBEDDED_IMAGES_END === -->\n"
        )
    else:
        injection_block = (
            "\n  <!-- === EMBEDDED_IMAGES_START === -->\n"
            "  <!-- Repositório de Imagens em Base64 mantido no final do arquivo para não poluir o HTML acima -->\n"
            "  <script id=\"bio-embedded-images\">\n"
            f"    const BIO_EMBEDDED_IMAGES = {json_images};\n\n"
            "    (function() {\n"
            "      function applyBase64Images() {\n"
            "        const imgs = document.querySelectorAll('img[data-base64-src]');\n"
            "        for (let i = 0; i < imgs.length; i++) {\n"
            "          const key = imgs[i].getAttribute('data-base64-src');\n"
            "          if (BIO_EMBEDDED_IMAGES[key]) {\n"
            "            imgs[i].src = BIO_EMBEDDED_IMAGES[key];\n"
            "          }\n"
            "        }\n"
            "      }\n"
            "      // Executa imediatamente para elementos já analisados no DOM\n"
            "      applyBase64Images();\n"
            "      // Garante execução caso algum elemento seja inserido dinamicamente\n"
            "      if (document.readyState === 'loading') {\n"
            "        document.addEventListener('DOMContentLoaded', applyBase64Images);\n"
            "      }\n"
            "    })();\n"
            "  </script>\n"
            "  <!-- === EMBEDDED_IMAGES_END === -->\n"
        )

    # Injeta antes de </body> ou no final do arquivo
    if "</body>" in modified_html:
        modified_html = modified_html.replace("</body>", f"{injection_block}</body>", 1)
    else:
        modified_html += injection_block

    with open(html_path, 'w', encoding='utf-8') as f:
        f.write(modified_html)

    print("\n" + "="*60)
    print(" [CONCLUÍDO COM SUCESSO!]")
    print("="*60)
    print(f" Imagens convertidas: {len(base64_data)}")
    print(f" Tamanho original total: {total_original_bytes / (1024*1024):.2f} MB")
    print(f" Tamanho Base64 total:   {total_b64_bytes / (1024*1024):.2f} MB")
    print(f" Arquivo HTML atualizado: {html_path}")
    print(f" Backup de segurança em:  {backup_path}")
    print("="*60)
    return True

def restore_backup(html_path):
    backup_path = f"{html_path}.bak"
    if not os.path.isfile(backup_path):
        print(f"Erro: Backup '{backup_path}' não encontrado.")
        return False
    shutil.copy2(backup_path, html_path)
    print(f"[OK] Arquivo '{html_path}' restaurado com sucesso a partir do backup!")
    return True

def main():
    default_html = os.path.join("OrigemVida_Evolucao", "index.html")

    if len(sys.argv) > 1 and sys.argv[1] == "--restore":
        target = sys.argv[2] if len(sys.argv) > 2 else default_html
        restore_backup(target)
        return

    separate_js = "--separate-js" in sys.argv
    args = [a for a in sys.argv[1:] if a != "--separate-js"]

    if args:
        target_html = args[0].strip('"').strip("'")
    else:
        if os.path.exists(default_html):
            print(f"Alvo padrão detectado: {default_html}")
            resp = input(f"Pressione ENTER para processar '{default_html}' (ou digite outro caminho): ").strip('"').strip("'")
            target_html = resp if resp else default_html
        else:
            target_html = input("Digite o caminho do arquivo HTML: ").strip('"').strip("'")

    process_html(target_html, separate_js=separate_js)

if __name__ == "__main__":
    main()
