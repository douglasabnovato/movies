/*
 * voltaDaFicha.js · O que a troca entre a lista e a ficha precisa lembrar para o foco do teclado não se perder (#147).
 * Fica só na memória da página: ao recarregar, tudo começa do zero.
 */
import { useEffect } from "react";
import { useLocation } from "react-router";

let origem = null;
let primeiraChave;
let trocou = false;

/* O filme aberto, a lista em que ele estava e a altura da rolagem. */
export function guardarOrigem(filme, lista) {
  origem = { filme, lista, rolagem: window.scrollY };
}

/* A origem guardada, se a lista na tela é a mesma de onde a pessoa saiu. */
export function origemNaLista(lista) {
  return origem?.lista === lista ? origem : null;
}

/* Devolve uma função que diz se a pessoa já trocou de página: na primeira abertura do site, o foco não é movido. */
export function useTrocaDePagina() {
  const { key } = useLocation();
  useEffect(() => {
    primeiraChave ??= key;
    if (key !== primeiraChave) trocou = true;
  }, [key]);
  return jaTrocou;
}

const jaTrocou = () => trocou;

/* O foco se perde quando o elemento que o tinha sai da tela: só então ele pode ser levado a outro lugar. */
export const focoPerdido = () =>
  document.activeElement === document.body || document.activeElement === null;
/* fim de voltaDaFicha.js */
