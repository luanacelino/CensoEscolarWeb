
import { useEffect, useState } from 'react'
import * as yup from 'yup'

const schema = yup.object({
  no_entidade: yup.string().required('O nome da instituição é obrigatório'),
  co_entidade: yup.number()
    .typeError('Informe o código da instituição')
    .required('O código da instituição é obrigatório'),
  no_uf: yup.string().required('Selecione uma UF'),
  sg_uf: yup.string().required('A sigla da UF é obrigatória'),
  co_uf: yup.number().required('Selecione uma UF'),
  no_municipio: yup.string().required('Selecione um município'),
  co_municipio: yup.number().required('Selecione um município'),
  nu_ano_censo: yup.number()
    .typeError('Informe o ano do Censo')
    .required('O ano do Censo é obrigatório'),
  qt_mat_bas: yup.number()
    .typeError('Informe a quantidade de matrículas')
    .min(0, 'A quantidade não pode ser negativa')
    .required('A quantidade de matrículas é obrigatória')
})

function Search({ instituicaoParaEditar, onCadastroSucesso }) {
  const [form, setForm] = useState({
    no_entidade: '',
    co_entidade: '',
    no_uf: '',
    sg_uf: '',
    co_uf: '',
    no_municipio: '',
    co_municipio: '',
    nu_ano_censo: '',
    qt_mat_bas: ''
  })

  const [erros, setErros] = useState({})
  const [estados, setEstados] = useState([])
  const [municipios, setMunicipios] = useState([])

  // Busca os estados na API
  useEffect(() => {
    fetch('http://localhost:5000/estados?_sort=nome')
      .then((response) => response.json())
      .then((data) => setEstados(data))
      .catch((error) => console.error('Erro ao buscar estados:', error))
  }, [])

  // Carrega os dados da instituição quando for edição
  useEffect(() => {
    if (instituicaoParaEditar) {
      setForm({
        no_entidade: instituicaoParaEditar.no_entidade || '',
        co_entidade: instituicaoParaEditar.co_entidade || '',
        no_uf: instituicaoParaEditar.no_uf || '',
        sg_uf: instituicaoParaEditar.sg_uf || '',
        co_uf: instituicaoParaEditar.co_uf || '',
        no_municipio: instituicaoParaEditar.no_municipio || '',
        co_municipio: instituicaoParaEditar.co_municipio || '',
        nu_ano_censo: instituicaoParaEditar.nu_ano_censo || '',
        qt_mat_bas: instituicaoParaEditar.qt_mat_bas ?? ''
      })
    } else {
      setForm({
        no_entidade: '',
        co_entidade: '',
        no_uf: '',
        sg_uf: '',
        co_uf: '',
        no_municipio: '',
        co_municipio: '',
        nu_ano_censo: '',
        qt_mat_bas: ''
      })
    }

    setErros({})
  }, [instituicaoParaEditar])

  // Busca os municípios da UF selecionada
  useEffect(() => {
    if (form.co_uf) {
      fetch(`http://localhost:5000/municipios?uf_id=${form.co_uf}&_sort=nome`)
        .then((response) => response.json())
        .then((data) => setMunicipios(data))
        .catch((error) => console.error('Erro ao buscar municípios:', error))
    } else {
      setMunicipios([])
    }
  }, [form.co_uf])

  const handleChange = (event) => {
    const { name, value } = event.target

    if (name === 'co_uf') {
      const estadoSelecionado = estados.find(
        (estado) => estado.id === Number(value)
      )

      setForm({
        ...form,
        co_uf: value ? Number(value) : '',
        no_uf: estadoSelecionado ? estadoSelecionado.nome : '',
        sg_uf: estadoSelecionado ? estadoSelecionado.sigla : '',
        no_municipio: '',
        co_municipio: ''
      })
    } else if (name === 'co_municipio') {
      const municipioSelecionado = municipios.find(
        (municipio) => municipio.id === Number(value)
      )

      setForm({
        ...form,
        co_municipio: value ? Number(value) : '',
        no_municipio: municipioSelecionado ? municipioSelecionado.nome : ''
      })
    } else {
      setForm({
        ...form,
        [name]: value
      })
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const dadosValidados = await schema.validate(form, {
        abortEarly: false
      })

      const url = instituicaoParaEditar
        ? `http://localhost:5000/instituicoesensino/${instituicaoParaEditar.id}`
        : 'http://localhost:5000/instituicoesensino'

      const response = await fetch(url, {
        method: instituicaoParaEditar ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dadosValidados)
      })

      if (!response.ok) {
        throw new Error('Não foi possível salvar a instituição.')
      }

      alert(
        instituicaoParaEditar
          ? 'Instituição atualizada com sucesso!'
          : 'Instituição cadastrada com sucesso!'
      )

      setErros({})
      onCadastroSucesso()

    } catch (error) {
      if (error.inner) {
        const novosErros = {}

        error.inner.forEach((erro) => {
          novosErros[erro.path] = erro.message
        })

        setErros(novosErros)
      } else {
        console.error('Erro ao salvar instituição:', error)
        alert(error.message || 'Erro ao salvar instituição.')
      }
    }
  }

  return (
    <form id="formSearch" onSubmit={handleSubmit} noValidate>

      <label htmlFor="no_entidade">Nome da instituição</label>
      <input
        type="text"
        className="form-control"
        id="no_entidade"
        name="no_entidade"
        value={form.no_entidade}
        onChange={handleChange}
      />
      {erros.no_entidade && <p className="text-danger">{erros.no_entidade}</p>}

      <br />

      <label htmlFor="co_entidade">Código da instituição</label>
      <input
        type="number"
        className="form-control"
        id="co_entidade"
        name="co_entidade"
        value={form.co_entidade}
        onChange={handleChange}
      />
      {erros.co_entidade && <p className="text-danger">{erros.co_entidade}</p>}

      <br />

      <label htmlFor="co_uf">Unidade Federativa</label>
      <select
        className="form-select"
        id="co_uf"
        name="co_uf"
        value={form.co_uf}
        onChange={handleChange}
      >
        <option value="">Selecione uma UF</option>
        {estados.map((estado) => (
          <option key={estado.id} value={estado.id}>
            {estado.nome} - {estado.sigla}
          </option>
        ))}
      </select>
      {erros.no_uf && <p className="text-danger">{erros.no_uf}</p>}

      <br />

      <label htmlFor="co_municipio">Município</label>
      <select
        className="form-select"
        id="co_municipio"
        name="co_municipio"
        value={form.co_municipio}
        onChange={handleChange}
        disabled={!form.co_uf}
      >
        <option value="">Selecione um município</option>
        {municipios.map((municipio) => (
          <option key={municipio.id} value={municipio.id}>
            {municipio.nome}
          </option>
        ))}
      </select>
      {erros.no_municipio && <p className="text-danger">{erros.no_municipio}</p>}

      <br />

      <label htmlFor="nu_ano_censo">Ano do Censo</label>
      <input
        type="number"
        className="form-control"
        id="nu_ano_censo"
        name="nu_ano_censo"
        value={form.nu_ano_censo}
        onChange={handleChange}
      />
      {erros.nu_ano_censo && <p className="text-danger">{erros.nu_ano_censo}</p>}

      <br />

      <label htmlFor="qt_mat_bas">Matrículas básicas</label>
      <input
        type="number"
        className="form-control"
        id="qt_mat_bas"
        name="qt_mat_bas"
        value={form.qt_mat_bas}
        onChange={handleChange}
      />
      {erros.qt_mat_bas && <p className="text-danger">{erros.qt_mat_bas}</p>}

    </form>
  )
}

export default Search
