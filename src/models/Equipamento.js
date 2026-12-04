class Equipamento {
    constructor({
        id = null,
        clienteId,
        tipo,
        marca,
        modelo,
        numeroSerie = null,
        observacoes = null
    }) {
        this.id = id;
        this.clienteId = clienteId;
        this.tipo = tipo;
        this.marca = marca;
        this.modelo = modelo;
        this.numeroSerie = numeroSerie;
        this.observacoes = observacoes;
    }

    validar() {
        const erros = [];

        const clienteId = Number(this.clienteId);

        if (
            !Number.isInteger(clienteId) ||
            clienteId <= 0
        ) {
            erros.push('Informe um cliente válido.');
        }

        if (!this.tipo || !String(this.tipo).trim()) {
            erros.push('O tipo do equipamento é obrigatório.');
        }

        if (!this.marca || !String(this.marca).trim()) {
            erros.push('A marca do equipamento é obrigatória.');
        }

        if (!this.modelo || !String(this.modelo).trim()) {
            erros.push('O modelo do equipamento é obrigatório.');
        }

        return erros;
    }
}

module.exports = Equipamento;