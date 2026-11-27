import { BrowserRouter, HashRouter, Switch, Route } from "react-router-dom";
import "./App.scss";
import Home from "./components/Home";
import PageNotFound from "./components/PageNotFound";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Contact from "./components/Contact";

const Router = import.meta.env.BASE_URL === '/' ? BrowserRouter : HashRouter;

function App() {
  return (
    <Router>
      <Switch>
        <Route exact path="/" component={Home} />
        <Route exact path="/skills" component={Skills} />
        <Route exact path="/projects" component={Projects} />
        <Route exact path="/contact" component={Contact} />
        <Route exact path="*" component={PageNotFound} />
      </Switch>
    </Router>
  );
}

export default App;
