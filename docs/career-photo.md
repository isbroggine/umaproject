# Geração de foto de carreira (Canvas 2D)

## O problema que esta solução resolve

Exportar uma UI como imagem (JPG/PNG) tem duas abordagens comuns:

- **`html2canvas` / DOM capture**: captura o HTML/CSS renderizado. Conveniente, mas produz texto desalinhado, fontes erradas e bugs de layout — especialmente em mobile e dark mode.
- **Canvas 2D API nativa**: desenha cada elemento manualmente com coordenadas explícitas. Pixel-perfect, sem dependências externas, funciona em todos os browsers.

Escolhemos Canvas 2D. O trade-off é que não existe um componente HTML como fonte de verdade — a função `generateCareerCanvas` É a fonte de verdade tanto para o preview quanto para o download.

---

## Como funciona

### 1. Geração

```typescript
async function generateCareerCanvas(): Promise<string> {
  await document.fonts.ready; // aguarda as fontes carregarem
  // ... desenha no canvas com ctx.fillText, roundRect, gradients ...
  return canvas.toDataURL("image/jpeg", 0.95);
}
```

A função retorna um **data URL** (`data:image/jpeg;base64,...`). Ela não faz download — só produz o dado.

### 2. Trigger automático via `useEffect`

```typescript
useEffect(() => {
  if (phase !== "career" || !horse) return;
  generateCareerCanvas().then((url) => setCareerPhotoUrl(url));
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [phase]);
```

Quando `phase` muda para `"career"`, o canvas é gerado uma vez e o URL é salvo em estado (`careerPhotoUrl`).

### 3. Preview responsivo

```tsx
<img
  src={careerPhotoUrl}
  alt={`Carreira de ${horse.name}`}
  style={{ width: "100%", maxWidth: "640px", borderRadius: "8px", display: "block" }}
/>
```

O `<img>` escala automaticamente em qualquer tela. A imagem gerada é sempre 800×H px — só o _display_ é responsivo.

### 4. Download

```typescript
function downloadCareerPhoto() {
  if (!careerPhotoUrl || !horse) return;
  const link = document.createElement("a");
  link.download = `${horse.name}-umaproject.jpg`;
  link.href = careerPhotoUrl; // reutiliza o URL já gerado
  link.click();
}
```

Zero re-renderização: o download usa o mesmo data URL do preview.

---

## Qualidade de imagem

O canvas usa `scale: 2` (retina):

```typescript
const W = 800; // largura lógica
const scale = 2;
canvas.width = W * scale;   // 1600px físico
canvas.height = H * scale;
ctx.scale(scale, scale);
// ... todo o desenho usa coordenadas em W (800px) ...
canvas.toDataURL("image/jpeg", 0.95); // exporta 800px com qualidade 0.95
```

O resultado é um JPG de 800px nítido em telas retina.

---

## Fontes e texto

Sempre aguarde `document.fonts.ready` antes de desenhar. Sem isso, `ctx.fillText` pode usar fontes de fallback e as medidas de texto ficam erradas.

```typescript
await document.fonts.ready;
```

Para centralizar texto com precisão, use:

```typescript
ctx.textAlign = "center";
ctx.textBaseline = "middle";
ctx.fillText(text, centerX, centerY);
```

Nunca confie em `top` + offsets manuais — cada browser calcula as métricas de forma diferente.

---

## Altura dinâmica

A altura do canvas é calculada _antes_ de criar o canvas, somando as alturas de cada seção. Seções com conteúdo variável (como badges de título que podem quebrar em múltiplas linhas) são pré-medidas num canvas auxiliar:

```typescript
const measureCanvas = document.createElement("canvas");
const mctx = measureCanvas.getContext("2d")!;
mctx.font = `600 12px ${fSans}`;
// mede quantas linhas os badges vão ocupar
// calcula rows e titlesH
```

Só depois disso o canvas final é criado com `canvas.height = H * scale`.

---

## Reutilizando em outra parte do projeto

O padrão é portátil. Para exportar qualquer tela do projeto como imagem:

1. **Crie a função geradora** retornando `Promise<string>`:
   ```typescript
   async function generateMyCanvas(): Promise<string> {
     await document.fonts.ready;
     const canvas = document.createElement("canvas");
     // ... desenhe ...
     return canvas.toDataURL("image/jpeg", 0.92);
   }
   ```

2. **Salve o URL em estado** via `useEffect` no momento certo:
   ```typescript
   const [photoUrl, setPhotoUrl] = useState<string | null>(null);
   
   useEffect(() => {
     if (/* condição de trigger */) {
       generateMyCanvas().then(setPhotoUrl);
     }
   }, [/* dependência de trigger */]);
   ```

3. **Preview**:
   ```tsx
   {photoUrl && <img src={photoUrl} style={{ width: "100%", maxWidth: "640px" }} />}
   ```

4. **Download**:
   ```typescript
   const link = document.createElement("a");
   link.download = "arquivo.jpg";
   link.href = photoUrl!;
   link.click();
   ```

---

## Localização no código

Arquivo: `app/race/page.tsx`

| Símbolo | Linha aprox. | Descrição |
|---|---|---|
| `generateCareerCanvas` | ~1230 | Função principal — desenha e retorna o data URL |
| `downloadCareerPhoto` | ~1525 | Dispara o download usando o URL em estado |
| `useEffect` (phase === "career") | ~970 | Gera o canvas quando a carreira termina |
| `careerPhotoUrl` state | ~908 | Armazena o data URL gerado |
| `<img src={careerPhotoUrl}>` | ~2260 | Preview responsivo na página |
