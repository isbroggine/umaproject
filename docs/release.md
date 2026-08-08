# Como fazer uma release

## Versionamento semântico

```
1 . 0 . 0
│   │   │
│   │   └── PATCH → correção de bug
│   └────── MINOR → nova funcionalidade compatível
└────────── MAJOR → mudança incompatível / redesign estrutural
```

### Quando incrementar cada número

| Tipo | Quando usar | Exemplo |
|---|---|---|
| **PATCH** | Corrigiu um bug, ajuste visual, texto errado | `1.0.0` → `1.0.1` |
| **MINOR** | Adicionou uma feature nova sem quebrar nada existente | `1.0.1` → `1.1.0` |
| **MAJOR** | Mudou fluxo principal, quebrou compatibilidade, refez estrutura | `1.1.0` → `2.0.0` |

> Ao incrementar MINOR, o PATCH volta a zero. Ao incrementar MAJOR, MINOR e PATCH voltam a zero.

---

## Processo de release

### 1. Garantir que a branch está pronta

```bash
git checkout main
git pull origin main
```

Certifique-se de que todos os PRs da release já foram mergeados em `main`.

### 2. Atualizar a versão no `package.json`

```json
{
  "version": "1.1.0"
}
```

Faça o commit diretamente em `main`:

```bash
git add package.json
git commit -m "chore: bump version to 1.1.0"
```

### 3. Criar a tag

```bash
git tag v1.1.0
git push origin main --tags
```

A tag sempre leva o prefixo `v` (`v1.0.0`, não `1.0.0`).

### 4. Criar a release no GitHub

```bash
gh release create v1.1.0 \
  --title "v1.1.0" \
  --notes "Descreva aqui o que mudou nessa versão."
```

Ou acesse **GitHub → Releases → Draft a new release** e selecione a tag criada.

---

## Branches de release

Para releases grandes (MAJOR ou MINOR com múltiplos PRs), use uma branch dedicada:

```
release-1.1
```

O trabalho vai para `release-1.1`, e ao finalizar, faz-se o merge em `main` + tag.

Para correções rápidas (PATCH), pode-se commitar direto em `main` sem branch separada.

---

## Convenção de commits

Siga o padrão abaixo para que o histórico do git descreva o que cada commit faz:

| Prefixo | Quando usar |
|---|---|
| `feat:` | Nova funcionalidade |
| `fix:` | Correção de bug |
| `chore:` | Tarefas de manutenção (bump de versão, configs) |
| `docs:` | Alterações em documentação |
| `refactor:` | Refatoração sem mudança de comportamento |
| `style:` | Ajuste visual / CSS sem mudança de lógica |

Exemplos:
```
feat: adicionar sistema de foto de carreira
fix: corrigir contagem de vitórias na tela de resultado
chore: bump version to 1.1.0
docs: adicionar guia de release
```

---

## Checklist de release

```
[ ] Todos os PRs da release mergeados em main
[ ] Testei o fluxo completo localmente (criar cavalo → correr → carreira)
[ ] Versão atualizada no package.json
[ ] Commit de bump feito em main
[ ] Tag criada com prefixo v (ex: v1.1.0)
[ ] Tag enviada com git push origin main --tags
[ ] Release criada no GitHub com notas do que mudou
```
