"""
[LEGADO] Script: img_to_base64.py
AVISO: Mantido apenas como referência histórica. Novas aulas e refatorações
do Sci-Nogueira NÃO devem embutir imagens grandes em Base64 no HTML; use arquivos
otimizados (WebP/SVG) em `img/`.
"""

import sys
import os
import base64
import mimetypes

def convert_image_to_base64(file_path):
    """
    Converte um arquivo de imagem para string Base64 formatada em Data URI.
    """
    if not os.path.isfile(file_path):
        print(f"Erro: O arquivo '{file_path}' não foi encontrado.")
        return None, None

    # Detecta o tipo MIME da imagem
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

    with open(file_path, "rb") as image_file:
        encoded_bytes = base64.b64encode(image_file.read())
        base64_string = encoded_bytes.decode('utf-8')

    data_uri = f"data:{mime_type};base64,{base64_string}"
    img_tag = f'<img src="{data_uri}" alt="Imagem">'

    return data_uri, img_tag

def main():
    # Permite passar o caminho via argumento de linha de comando ou input interativo
    if len(sys.argv) > 1:
        file_path = sys.argv[1].strip('"').strip("'")
    else:
        file_path = input("Arraste e solte a imagem aqui (ou digite o caminho): ").strip('"').strip("'")

    if not file_path:
        print("Nenhum caminho informado.")
        return

    data_uri, img_tag = convert_image_to_base64(file_path)

    if data_uri:
        # Salva o resultado em um arquivo .txt junto à imagem original
        base_name = os.path.splitext(file_path)[0]
        output_txt = f"{base_name}_base64.txt"

        with open(output_txt, "w", encoding="utf-8") as f:
            f.write("=== DATA URI (Para usar em <img src='...'> ou CSS url('...')) ===\n\n")
            f.write(data_uri + "\n\n")
            f.write("=== TAG HTML PRONTA ===\n\n")
            f.write(img_tag + "\n")

        # Tenta copiar automaticamente para a área de transferência
        copied = False
        try:
            import pyperclip
            pyperclip.copy(data_uri)
            copied = True
        except ImportError:
            pass

        print("\n" + "="*50)
        print(" SUCCESSO / IMAGEM CONVERTIDA!")
        print("="*50)
        print(f" Arquivo gerado com o Base64: {output_txt}")
        if copied:
            print(" O Data URI foi copiado para a sua área de transferência (Ctrl + V)!")
        else:
            print(" Dica: Instale 'pyperclip' (`pip install pyperclip`) para copiar automaticamente!")
        print("="*50)

if __name__ == "__main__":
    main()
