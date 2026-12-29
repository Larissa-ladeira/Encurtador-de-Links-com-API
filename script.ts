type EstadoVisual = "sucesso" | "erro" | "copiado";
const CLASSES_ESTADO: readonly EstadoVisual[] = ["sucesso", "erro", "copiado"];

const caixa = document.querySelector(".caixa") as HTMLElement;
const inputUrl = document.getElementById("input-url") as HTMLInputElement;
const btnEncurtar = document.getElementById("btn-encurtar") as HTMLButtonElement;
const btnCopiar = document.getElementById("btn-copiar") as HTMLButtonElement;

const API_URL = "https://da.gd/s";
const DURACAO_FEEDBACK = 2500;
const textoOriginalCopiar = btnCopiar.textContent ?? "Copiar";

let ultimaUrlLonga = "";
let ultimoEncurtamento = "";
const timers = new Map<HTMLElement, number>();
let timerTextoCopiar: number | undefined;

function normalizarUrl(valor: string): string | null {
    const texto = valor.trim();
    if (!texto) return null;

    const comProtocolo = /^https?:\/\//i.test(texto) ? texto : `https://${texto}`;

    try {
        const url = new URL(comProtocolo);
        if (!url.hostname.includes(".")) return null;
        return url.toString();
    } catch {
        return null;
    }
}

function aplicarEstado(elementos: HTMLElement[], classe: EstadoVisual): void {
    for (const elemento of elementos) {
        const timer = timers.get(elemento);
        if (timer !== undefined) {
            window.clearTimeout(timer);
            timers.delete(elemento);
        }

        elemento.classList.remove(...CLASSES_ESTADO);
        elemento.classList.add(classe);

        timers.set(
            elemento,
            window.setTimeout(() => {
                elemento.classList.remove(classe);
                timers.delete(elemento);
            }, DURACAO_FEEDBACK)
        );
    }
}

async function encurtar(): Promise<void> {
    const valor = inputUrl.value.trim();
    const alvo = normalizarUrl(valor === ultimoEncurtamento ? ultimaUrlLonga : valor);

    if (!alvo) {
        aplicarEstado([caixa, inputUrl, btnEncurtar], "erro");
        alert("Por favor, insira uma URL válida!");
        return;
    }

    btnEncurtar.disabled = true;
    btnEncurtar.textContent = "Encurtando...";

    try {
        const resposta = await fetch(`${API_URL}?url=${encodeURIComponent(alvo)}`);
        if (!resposta.ok) {
            throw new Error(`Erro da API (${resposta.status})`);
        }

        const shortUrl = (await resposta.text()).trim();
        if (!/^https?:\/\/da\.gd\/\S+$/.test(shortUrl)) {
            throw new Error("Resposta inválida da API");
        }

        inputUrl.value = shortUrl;
        ultimaUrlLonga = alvo;
        ultimoEncurtamento = shortUrl;
        aplicarEstado([caixa, inputUrl, btnEncurtar], "sucesso");
        alert("URL encurtada com sucesso!");
    } catch (erro) {
        aplicarEstado([caixa, inputUrl, btnEncurtar], "erro");
        alert("Ops! Algo deu errado: " + (erro instanceof Error ? erro.message : String(erro)));
    } finally {
        btnEncurtar.disabled = false;
        btnEncurtar.textContent = "Encurtar";
    }
}

async function copiar(): Promise<void> {
    const valor = inputUrl.value.trim();
    if (!valor) {
        aplicarEstado([caixa, inputUrl, btnCopiar], "erro");
        alert("Não há nada para copiar!");
        return;
    }

    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(valor);
        } else {
            inputUrl.select();
            inputUrl.setSelectionRange(0, inputUrl.value.length);
            if (!document.execCommand("copy")) {
                throw new Error("Falha ao copiar");
            }
        }

        aplicarEstado([caixa, inputUrl, btnCopiar], "copiado");
        btnCopiar.textContent = "Copiado!";
        if (timerTextoCopiar !== undefined) {
            window.clearTimeout(timerTextoCopiar);
        }
        timerTextoCopiar = window.setTimeout(() => {
            btnCopiar.textContent = textoOriginalCopiar;
        }, DURACAO_FEEDBACK);
    } catch {
        aplicarEstado([caixa, inputUrl, btnCopiar], "erro");
        alert("Não foi possível copiar automaticamente. Selecione e copie manualmente.");
    }
}

btnEncurtar.addEventListener("click", () => void encurtar());
btnCopiar.addEventListener("click", () => void copiar());
inputUrl.addEventListener("keydown", (evento: KeyboardEvent) => {
    if (evento.key === "Enter") {
        void encurtar();
    }
});
