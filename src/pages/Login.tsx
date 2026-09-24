import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ShieldCheck,
  Building2,
  Lock,
  Mail,
  User,
  ArrowRight,
  AlertCircle,
  KeyRound,
  Users2,
  CheckCircle2,
} from 'lucide-react'

export default function Login() {
  const { login, registerAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState('')

  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regLoading, setRegLoading] = useState(false)
  const [regError, setRegError] = useState('')
  const [regSuccess, setRegSuccess] = useState('')

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/'

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoginError('')
    setLoginLoading(true)
    try {
      await login(email.trim(), password)
      navigate(from, { replace: true })
    } catch (error: unknown) {
      setLoginError(error instanceof Error ? error.message : 'Não foi possível realizar o login.')
    } finally {
      setLoginLoading(false)
    }
  }

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setRegError('')
    setRegSuccess('')

    if (!regName.trim()) {
      setRegError('Informe o nome completo.')
      return
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      setRegError('Informe um e-mail válido.')
      return
    }
    if (regPassword.length < 12) {
      setRegError('A senha deve conter no mínimo 12 caracteres.')
      return
    }

    setRegLoading(true)
    try {
      await registerAdmin(regEmail.trim(), regPassword, regName.trim())
      setRegSuccess('Primeiro acesso criado. Redirecionando...')
      setTimeout(() => navigate('/', { replace: true }), 900)
    } catch (error: unknown) {
      setRegError(
        error instanceof Error ? error.message : 'Não foi possível criar o primeiro acesso.',
      )
    } finally {
      setRegLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-between text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/60 backdrop-blur px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight text-white">RH Pucci</span>
                <Badge
                  variant="outline"
                  className="border-emerald-500/40 text-emerald-400 text-xs py-0"
                >
                  Uso Interno
                </Badge>
              </div>
              <p className="text-xs text-slate-400">Pucci Soluções Ambientais Ltda.</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Ambiente restrito e autenticado</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-white">Portal do RH Pucci</h1>
            <p className="text-sm text-slate-400">Acesse com suas credenciais corporativas.</p>
          </div>

          <Card className="border-slate-800 bg-slate-950/80 shadow-2xl backdrop-blur text-slate-100">
            <Tabs defaultValue="login" className="w-full">
              <div className="px-6 pt-5">
                <TabsList className="grid w-full grid-cols-2 bg-slate-900 border border-slate-800">
                  <TabsTrigger
                    value="login"
                    className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
                  >
                    Entrar
                  </TabsTrigger>
                  <TabsTrigger
                    value="novo-admin"
                    className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
                  >
                    Primeiro acesso
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="login">
                <CardHeader className="pt-4 pb-2">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2 text-white">
                    <KeyRound className="h-4 w-4 text-emerald-400" /> Entrar no sistema
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    E-mail e senha fornecidos pela Champion.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-2">
                  {loginError && (
                    <Alert
                      variant="destructive"
                      className="bg-red-950/50 border-red-800 text-red-200"
                    >
                      <AlertCircle className="h-4 w-4 text-red-400" />
                      <AlertTitle className="text-xs font-semibold">
                        Falha de autenticação
                      </AlertTitle>
                      <AlertDescription className="text-xs">{loginError}</AlertDescription>
                    </Alert>
                  )}
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-slate-400" /> E-mail corporativo
                      </label>
                      <Input
                        type="email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="nome@pucciambiental.com.br"
                        className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5 text-slate-400" /> Senha de acesso
                      </label>
                      <Input
                        type="password"
                        required
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="••••••••••••"
                        className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={loginLoading}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 shadow-lg shadow-emerald-600/30"
                    >
                      {loginLoading ? (
                        'Validando credenciais...'
                      ) : (
                        <span className="flex items-center justify-center gap-2">
                          Acessar RH Pucci <ArrowRight className="h-4 w-4" />
                        </span>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </TabsContent>

              <TabsContent value="novo-admin">
                <CardHeader className="pt-4 pb-2">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2 text-white">
                    <Users2 className="h-4 w-4 text-emerald-400" /> Configurar primeiro acesso
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    Esta operação só funciona enquanto não houver usuário configurado.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-2">
                  {regError && (
                    <Alert
                      variant="destructive"
                      className="bg-red-950/50 border-red-800 text-red-200"
                    >
                      <AlertCircle className="h-4 w-4 text-red-400" />
                      <AlertTitle className="text-xs font-semibold">Erro no cadastro</AlertTitle>
                      <AlertDescription className="text-xs">{regError}</AlertDescription>
                    </Alert>
                  )}
                  {regSuccess && (
                    <Alert className="bg-emerald-950/50 border-emerald-800 text-emerald-200">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <AlertTitle className="text-xs font-semibold">Sucesso</AlertTitle>
                      <AlertDescription className="text-xs">{regSuccess}</AlertDescription>
                    </Alert>
                  )}
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-slate-400" /> Nome completo
                      </label>
                      <Input
                        type="text"
                        required
                        value={regName}
                        onChange={(event) => setRegName(event.target.value)}
                        placeholder="Nome da Champion"
                        className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-slate-400" /> E-mail de acesso
                      </label>
                      <Input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(event) => setRegEmail(event.target.value)}
                        placeholder="nome@pucciambiental.com.br"
                        className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5 text-slate-400" /> Senha (mínimo 12 caracteres)
                      </label>
                      <Input
                        type="password"
                        required
                        minLength={12}
                        value={regPassword}
                        onChange={(event) => setRegPassword(event.target.value)}
                        placeholder="••••••••••••"
                        className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={regLoading}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 shadow-lg shadow-emerald-600/30"
                    >
                      {regLoading ? 'Criando acesso...' : 'Criar primeiro acesso'}
                    </Button>
                  </form>
                </CardContent>
              </TabsContent>
            </Tabs>
            <CardFooter className="py-3 px-6 bg-slate-900/50 border-t border-slate-800 text-[11px] text-slate-500 text-center flex justify-center">
              Sistema interno · acessos individuais · sem credenciais demonstrativas no frontend
            </CardFooter>
          </Card>
        </div>
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950/40 py-4 px-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Pucci Soluções Ambientais — Gestão de Pessoas e Cultura.
      </footer>
    </div>
  )
}
