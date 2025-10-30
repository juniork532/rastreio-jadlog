import zipfile
import os
import json
from pathlib import Path

def extract_zip(zip_path, extract_to='extracted_project'):
    print(f"Extraindo arquivo: {zip_path}")
    print(f"Destino: {extract_to}\n")
    
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(extract_to)
    
    print(f"✓ Extração concluída!\n")
    return extract_to

def analyze_project_structure(root_path):
    print("=" * 60)
    print("ESTRUTURA DO PROJETO")
    print("=" * 60)
    
    file_count = 0
    dir_count = 0
    file_types = {}
    important_files = []
    
    for root, dirs, files in os.walk(root_path):
        level = root.replace(root_path, '').count(os.sep)
        indent = ' ' * 2 * level
        folder_name = os.path.basename(root)
        
        if level < 4:
            print(f'{indent}{folder_name}/')
        
        dir_count += len(dirs)
        
        subindent = ' ' * 2 * (level + 1)
        for file in files:
            file_count += 1
            ext = os.path.splitext(file)[1]
            file_types[ext] = file_types.get(ext, 0) + 1
            
            if level < 3:
                print(f'{subindent}{file}')
            
            if file in ['package.json', 'requirements.txt', 'composer.json', 
                       'Cargo.toml', 'go.mod', 'README.md', 'README.txt',
                       'index.html', 'index.js', 'main.py', 'app.py',
                       'tsconfig.json', 'vite.config.js', 'webpack.config.js']:
                important_files.append(os.path.join(root, file))
    
    print("\n" + "=" * 60)
    print("RESUMO DO PROJETO")
    print("=" * 60)
    print(f"Total de diretórios: {dir_count}")
    print(f"Total de arquivos: {file_count}")
    print(f"\nTipos de arquivos encontrados:")
    for ext, count in sorted(file_types.items(), key=lambda x: x[1], reverse=True):
        if ext:
            print(f"  {ext}: {count} arquivo(s)")
    
    return important_files

def detect_project_type(root_path, important_files):
    print("\n" + "=" * 60)
    print("ANÁLISE DO TIPO DE PROJETO")
    print("=" * 60)
    
    project_info = {
        'type': 'Desconhecido',
        'framework': None,
        'language': None,
        'dependencies': []
    }
    
    for file_path in important_files:
        filename = os.path.basename(file_path)
        
        if filename == 'package.json':
            print(f"\n✓ Encontrado: {filename}")
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    project_info['type'] = 'Node.js/JavaScript'
                    project_info['language'] = 'JavaScript/TypeScript'
                    
                    print(f"  Nome: {data.get('name', 'N/A')}")
                    print(f"  Versão: {data.get('version', 'N/A')}")
                    print(f"  Descrição: {data.get('description', 'N/A')}")
                    
                    deps = data.get('dependencies', {})
                    if 'react' in deps:
                        project_info['framework'] = 'React'
                        print(f"  Framework: React")
                    elif 'vue' in deps:
                        project_info['framework'] = 'Vue.js'
                        print(f"  Framework: Vue.js")
                    elif 'angular' in deps or '@angular/core' in deps:
                        project_info['framework'] = 'Angular'
                        print(f"  Framework: Angular")
                    elif 'next' in deps:
                        project_info['framework'] = 'Next.js'
                        print(f"  Framework: Next.js")
                    elif 'express' in deps:
                        project_info['framework'] = 'Express.js'
                        print(f"  Framework: Express.js")
                    
                    if deps:
                        print(f"\n  Dependências principais:")
                        for dep, version in list(deps.items())[:10]:
                            print(f"    - {dep}: {version}")
                            project_info['dependencies'].append(dep)
            except Exception as e:
                print(f"  Erro ao ler package.json: {e}")
        
        elif filename == 'requirements.txt':
            print(f"\n✓ Encontrado: {filename}")
            project_info['type'] = 'Python'
            project_info['language'] = 'Python'
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    deps = f.readlines()
                    print(f"  Dependências Python:")
                    for dep in deps[:10]:
                        dep = dep.strip()
                        if dep and not dep.startswith('#'):
                            print(f"    - {dep}")
                            project_info['dependencies'].append(dep.split('==')[0])
            except Exception as e:
                print(f"  Erro ao ler requirements.txt: {e}")
    
    return project_info

def show_file_content(file_path, max_lines=50):
    print(f"\n{'=' * 60}")
    print(f"Conteúdo de: {os.path.basename(file_path)}")
    print('=' * 60)
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            lines = f.readlines()
            for i, line in enumerate(lines[:max_lines], 1):
                print(f"{i:3}: {line.rstrip()}")
            if len(lines) > max_lines:
                print(f"\n... ({len(lines) - max_lines} linhas adicionais)")
    except Exception as e:
        print(f"Erro ao ler arquivo: {e}")

if __name__ == "__main__":
    zip_file = "attached_assets/localize-app_1761790990125.zip"
    
    print("\n" + "=" * 60)
    print("EXTRATOR DE PROJETOS")
    print("=" * 60 + "\n")
    
    if os.path.exists(zip_file):
        extracted_path = extract_zip(zip_file)
        
        important_files = analyze_project_structure(extracted_path)
        
        project_info = detect_project_type(extracted_path, important_files)
        
        print(f"\n{'=' * 60}")
        print("ARQUIVOS IMPORTANTES ENCONTRADOS")
        print('=' * 60)
        for file_path in important_files:
            print(f"  - {os.path.relpath(file_path, extracted_path)}")
        
        print(f"\n{'=' * 60}")
        print("PRÓXIMOS PASSOS")
        print('=' * 60)
        print(f"1. O projeto foi extraído para: ./{extracted_path}/")
        print(f"2. Tipo de projeto: {project_info['type']}")
        if project_info['framework']:
            print(f"3. Framework detectado: {project_info['framework']}")
        print(f"4. Agora posso ajudá-lo a configurar e executar o projeto!")
        
    else:
        print(f"Erro: Arquivo {zip_file} não encontrado!")
