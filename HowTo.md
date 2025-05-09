# Silkė 3

Projektas yra React + Django (su Django Rest Framework).

Iš idėjos projektas panašus į Silkę 2, kuriame naudojome React + Express. Viskas veiks panašiai: iš React darysime request'us į Django backend'ą, jis juos apdoros ir atsiųs atsakyma. Tą patį mums darydavo ir Express.

## Įvadas

Šiame gide tiksliai neaprašysiu visko tiksliai, nes manau internete ir su generatyviniu intelektu geriau išsiversite.

Šiame gide paaiškinsiu:
* Kaip dirbti iš Front-end pusės.
* Įrankį, kuris padės jūsų darbe. 
* Ką išmokau apie Django

Django dalies skaityti nebūtina, galite "vibe codint" arba žiūrėti video gidus. Aš ten tikrai visko nepaaiškinau, bet paaiškiniau esminius momentus ir ką išmokau pats.

Siūlau pažiūrėti kokį nors video pradžiai. Šitas paviršutiniškai praeina Django su Django Rest Framework (DRF) naudojimą. Jis atrodo ilgokas, bet pradžioje ir pabaigoje galima praleisti "setup" ir "deployment" dalis.

https://www.youtube.com/watch?v=t-uAgI-AUxc

Asmeniškai sekiau šį įrašų rinkinį, tačiau čia labai daug informacijos, bet įrašai gražiai suskirstyti pagal temą, tai nebent norėsite daugiau informacijos tam tikra tema.

https://www.youtube.com/playlist?list=PL-2EBeDYMIbTLulc9FSoAXhbmXpLq2l5t

## React

Daug nėra ką aiškinti, visgi jau esate React ekspertai. Paaiškinsiu kai kurias mūsų sistemos specifikas.

### Auth

Paimti dabar prisijungusį naudotoją galima iš bet kurio puslapio štai šitaip

```tsx
import { useAuth } from "../components/api/AuthProvider";

function ExampleComponent() {
    const navigate = useNavigate();

    const { user, loading } = useAuth();

    return (
        <h1>{ loading ? "Loading..." : user.username }</h1>
    );
}
```

Kaip matome, taip pat suteikiamas kintamasis `loading`. `user` kintamasis gali būti `null`, net jei naudotojas prisijungęs, kol `loading` yra `true`. Taigi, įsitikinkite, kad sistema užsikrovė prieš darant veiksmus su `user`.

> [!IMPORTANT]
> Visi mano sukurti naudotojai sistemoje turi slaptažodį 'test'. O jų email yra jų email, kuri galite rasti arba Admin puslapyje (vėliau sužinosite) arba duomenų bazėje (irgi vėliau).

### HTTP requests

Atlikti request'ą į mūsų Django projektą yra paprasta pasinaudojus `DjangoBackend` objektu.

```tsx
const developerResponse = await DjangoBackend.get('/developer/about/');
```

> [!NOTE]
> Kaip matome, nereikia visos pradžios `localhost:8000`, užtenka tik galo.

Apie autentifikacija iš front-end pusės galvoti nereikia - viskas atliekama automatiškai. Pavyzdžiui, šiame pavyzdyje automatiškai paėmama dabar prisijungusio kūrėjo informacija (bet tik todėl, kad Django pusėje '/developer/about/' sukurtas tai padaryti).

Atitinkamai egzistuoja ir kiti HTTP metodai:

```tsx
await DjangoBackend.get('/example/path/');
await DjangoBackend.post('/example/path/', newObject);
await DjangoBackend.patch('/example/path/id/', updatedObject);
await DjangoBackend.put('/example/path/id/', updatedObject);
await DjangoBackend.delete('/example/path/id/');
```

> [!IMPORTANT]
> Visada gale nepamirškite pasvirusio brukšnelio. Nežinau kodėl, bet kartais neveikia be jo.

### Private Route

Jei norime, kad puslapis būtų pasiekiamas tik prisijungusio naudotojo, galime panaudoti `PrivateRoute.tsx` komponentu. Jo panaudojimas šiek tiek nelabai gražus, bet geriau neradau/nesugalvojau.

Paprasčiausiai bet kurį elementą App.tsx faile galima apgaubti su juo. Tuomet jis bus pasiekiamas tik prisijungusio naudotojo.

> App.tsx
```tsx
function App() {
  return (
    <>
      <BrowserRouter>
        <AuthProvider>
          <NavBar />
          <Routes>
            <Route index element={<PrivateRoute><HomePage /></PrivateRoute>} />
            <Route path='/developer/games' element={<DeveloperGamesPage />} />
            <Route path='/developer/games/create' element={<DeveloperGameAddPage />} />
            <Route path='/developer/games/:id/edit' element={<DeveloperGameEditPage />} />
            <Route path='/games/:id' element={<PrivateRoute requiredRole={Role.Developer}><GamePage /></PrivateRoute>} />
            <Route path='/login' element={<LoginPage />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </>
  );
}
```

Kaip matome, galima paduoti ir `requiredRole` `Role.Developer` arba `Role.Client`, kad tas puslapis būtų pasiekiamas tik vienos iš rolių mūsų sistemoje.

## Postman

Pavyzdžiui sukuriate API endpoint'ą `localhost:8000/games/`, kuris grąžina visus žaidimus sistemoje. Norite patikrinti, ar jis veikia. Per naršyklę tai padaryti galite nueję į `localhost:8000/games/`. Tačiau, jums išmes pranešimą, kad esate neprisijungęs.  Kita problema yra, kad iš naršyklės nepadarysite POST request'o, nes negalėsite siųsti jokios informacijos.

Tad nors nebūtina, stipriai rekomenduoju parsisiųsti [Postman](https://www.postman.com/downloads/) programą. Joje tiesiog galima patogiai daryti visus HTTP requestu'us, juos išsaugoti ir dalintis su kitais.

Parašiau jums šiokį tokį *template*, kad lengviau būtų testuoti savo kuriamą kodą. Atsidarius Postman, viršuje matysite `Import` mygtuką, su kuriuo galėsite importuoti failą, kurį atsiųsiu į Discord.

Tuomet, galite spausti, pavyzdžiui, "Login as Gearbox Games" ir būsite prisijungęs kaip tas kūrėjas. Jei tada paspausite "Get current Developer", jums išmes dabar prisijungusio kūrėjo informaciją (t.y. Gearbox Games).

Būtina būti bent kažkuo prisijungus, kitaip neleis dauguma dalykų daryti, nes mūsų *default* `permission_class` yra `IsAuthenticated`, apie ką sužinosite vėliau.

Kai kursite savo request'us, jei prireiks `body` (darant POST, PATCH arba PUT), pasirinkite `raw` ir tada `JSON` ir tuomet įveskite savo reikiama informacija JSON formatu. Jei nelabai aišku, bandykite pasižiūrėti mano jau sukuruts kaip pavyzdį.

## Django + DRF

Sunkiausi ši darbo dalis bus priprasti prie Django. Django iš idėjos yra labai lengva naudoti, nes daug kas abstraktuota nuo mūsų kaip programuotojų. Tai ateina su pliusais ir minusais.

Iš vienos pusės, lengvą kurti projektus, kai jau esi pripratęs prie kaip Django veikia ir kokie funkcionalumai egzistuoja šiame framework'e. Nereikia pačiam rašyti common use cases ranka vėl ir vėl. Pavyzdžiui, sukurti CRUD kuris ledižia peržiūrėti visus, peržiūrėti vieną, sukurti, atnaujinti ir ištrinti galima su vos 3 linijomis kodo.

Iš kitos pusės, mums, kaip naujiem, šiek tiek sudėtinga, nes daug dalykų veikia automatiškai kaip "magija" ir reikia tiesiog žinoti tam tikrus dalykus. Pavyzdžiui, galbūt nežinotumėte apie tą 3 linijų būdą, tad kurtumėte ranka kiekvieną operaciją.

Šiais laikais, su tuo ypač padės generatyvinis intelektas. Tad jei norite kažką sukurit bet nežinote tiksliai kaip, manau jis padės užvesti ant kelio.

`server` aplanke rasite du pagrindius aplankus: `silke3` ir `api`. Pagrinde dirbsite `api` aplanke. Ten yra visi modeliai, serializers, views ir settings. `silke3` yra kaip viso projekto aplankas. Ten eisite nebent jei reikia pakeisti kažkokį nustatymą visam projektui.

### Models

Pradžia Django yra modeliai. Naudojant Django, nereikia rašyti SQL - viskas padaromą per Django ORM'ą, t.y. naudojant Python objektus galime aprašyti, kaip turėtų atrodyti mūsų duoemenų bazė. Tuomet šį Django projektą galima prijungti prie bet kokios duomenų bazės (MySQL, SQL Server, Postregresql ir t.t.) ir viskas bus sukurta ir naudojama automatiškai!

Galime pasižiūrėti pavyzdį mūsų sistemoje.

> Game.py
```python
class Game(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    release_date = models.DateField()
    price = models.DecimalField(max_digits=7, decimal_places=2)
    image = models.ImageField(upload_to='gameImages/', blank=True, null=True)
    client_visibility = models.BooleanField(default=False)
    steam_id = models.PositiveIntegerField(blank=True, null=True)

    developer = models.ForeignKey(Developer, on_delete=models.RESTRICT, related_name="games")

    def __str__(self):
        return f"{self.steam_id} {self.name}"
```

Matome, kad pakankamai intuityviai viskas atrodo. Galima žaidimui suteikti `name` ir jis aišku tiesiog yra `string`, tai per Django naudojamas `models.CharField()`. Taip pat matome, kad galima suteikti `max_length`.

Galima apibrėžti `__str__` funkciją visam modeliui. Šitaip pasakome Django, kaip turėtų atrodyti šis objektas atspausdintoje formoje.

Kiekvienam modeliui automatiškai sukuriamas laukas 'id', kuris turi įjungta auto increment.

Įdomi vieta yra `developer`, nes naudojamas išorinis raktas į kitą lentelę duomenų bazėje. Taigi, paduodamas `Developer` objektas (kuris, kaip ir Game, aprašytas kitame faile).

Kai turime žaidimą, bus galima gauti jo kūrėja tiesiog šitaip

```python
gameDeveloper = game.developer
```

ir kadangi davėme `related_name`, šis ryšis veikia ir atvirkšiai, t.y. galima daryti šitaip

```python
allDeveloperGames = developer.games
```

### Migrations

Atlikus pakeitimų modeliams, būtina juos tada 'migruoti' į duomenų bazę. Pavyzdžiui, jei pridėčiau prie žaidimų naują atributą 'žanrai', norėčiau, kad jis atsirastų duomenų bazėję.

Tai darome su komanda (būtinai esant `server` aplanke ir su įjungtu `(env)`)

```
python manage.py makemigrations
```

Jei kažką ne taip padarėte, parašys, kodėl jūsų migracijos nepavyko sukurti. Jei pavyko, galite 'apply'inti' savo migraciją į duomenų bazę

```
python manage.py migrate
```

> [!CAUTION]
> Yra problemytė, kur jei vienu metu kursime migracijas, baigsis blogai. Savo modelius galite kurti, tačiau kai norėsite rašyti `python manage.py makemigrations`, parašykite į Discord, kad tai darote. Sukūrę migraciją, ją apply'inkite ir tada papushinkite į github savo naują kodą. Tuomet parašykite, kad baigėte migraciją. Kiti galės tada savo daryti tokiu pačiu procesu.

### Serializers

Serializeriai paverčia Python objektą į JSON formatą. Tęsiant žaidimų pavyzdį pasižiūrėkime žaidimų serializerį.

```python
class GameSerializer(serializers.ModelSerializer):
    class Meta:
        model = Game
        fields = (
            'id',
            'name',
            'description',
            'release_date',
            'price',
            'client_visibility',
            'steam_id',
            'developer'
        )

    extra_kwargs = {
        'id': {'read_only': True},
    }

    def validate_price(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Price must be positive."
            )
        return value
```

Turime paduoti, kokio čia modelio serializer ir tuomet kuriuos laukus norime grąžinti, nes nebūtina visko grąžinti. Atreipkime demėsį į 'id', nes tokio lauko nekūrėme, bet kaip kaip sakiau prieštai, jis sukuriamas automatiškai.

Taip pat galima panaudoti `extra_kwargs`, kad padaryti lauką `read_only` arba `write_only`. 'id' yra `read_only`, nes noriu jį parodyti klientui, bet nenoriu leisti įrašyti ten reikšmės (nes noriu leisit auto increment pačiam nuspręsti naujo objekto 'id').

Pavyzdys `write_only` lauko būtų slaptažodis, kadangi norime leisti žmogui susikurti paskyrą, bet niekad nenorėsime rodyti jo slaptažodžio niekur puslapyje.

Galima netgi kurti funkcijas formatu `validate_{field_name}`. Tuomet šis serialier visada užtikrins, kad `price` yra teigiamas skaičius, o jei ne - išmes tą klaidą.

### Views

Asmeniškai čia man mistiškiausia dalis. Nemeluosiu, pilnai nesuprantu jos.

#### Function Based Views

Paprasčiausias View tipas. Galima tiesiogiai, ranka aprašyti, ką turėtų daryti Django gavęs request'ą į tam tikrą endpoint.

Pasižiūrėkime pavyzdį

```python
@api_view(['GET'])
def getGames(request):
    games = Game.objects.all()
    serializer = GameSerializer(data=games, many=True)
    return Response(serializer.data)
```

Paėmame visus žaidimus, juos paverčiama į JSON formatą, ir tuomet grąžiname.

Kad pilnai veiktų jis, reikai urls.py jį užregistruoti

> urls.py
```python
urlpatterns = [    
    path('games/', views.getGames),
]
```

Taigi, Django gavęs HTTP GET request į `localhost:8000/games/` įvykdys `getGames` funkciją, t.y grąžins visus žaidimus sistemoje.

Šitaip, naudodami funkcionalius views, galėtume sukurti ir vieno žaidimo paėmimą, pridėjimą, atnaujinimą ir ištrynimą.

Tačiau šitaip prarandame daug Django galios. Tokie views neleis atlikti pagination (t.y. puslapiavimo) ir daug kitų Django pliusų.

#### Class Based Views

Čia jau visko neišaiškinsiu, nes pats nežinau visko. Galiu pateikti tik kelis pavyzdžius, kuriuos išmokau.

Viską, ką viršuje aptarėme, galima atlikti daug paprasčiau panaudoujus [ModelViewSet](https://www.django-rest-framework.org/api-guide/viewsets/#modelviewset).

```python
class GameViewSet(viewsets.ModelViewSet):
    queryset = Game.objects.all()
    serializer_class = GameSerializer
```

ir tuomet užregistruoti

> urls.py
```
router.register('games', views.GameViewSet)
```

That's it. Ką tik sukūrėme tokias operacijas:

```
GET games/ - grąžins visus žaidimus
GET games/id/ - grąžins tam tikrą žaidimą
POST games/ - sukurs žaidimą
PATCH games/id/ - dalinai atnaujins žaidimą
PUT games/id/ - pilnai atnaujins žaidimą
DELETE games/id/ - ištrins žaidimą
```

Taigi, tam būtų prireikę 6 Function Based Views, kuriuos reiktų ranka aprašyti ir užregistruoti, bet tą patį padrėme per 3 linijas.

Šitų jau sukurtų View yra daugiau nei ModeViewSet. Juos galima rasti [Django Rest Framework dokumentacijoje](https://www.django-rest-framework.org/api-guide/viewsets/#genericviewset).

Kaip pavyzdys yra [ReadOnlyModelViewSet](https://www.django-rest-framework.org/api-guide/viewsets/#readonlymodelviewset), kuris daro tą patį, ką ModelViewSet, bet tik su skaitymo operacijomis.

Šie Class Based Views taip pat suteikia daugiau funkcionalumo, pavyzdžiui [Pagination](https://www.django-rest-framework.org/api-guide/pagination/), kas leis grąžinti tik dalį duomenų puslapiais, kad negrąžinti 1000 žaidimų vienu kartu.

#### Override

Svarbus faktas, kad galima *overridint* bet kurią iš operacijų pačiam. Vėl pasižiūrėkime operacijų sąrašą, bet šįkart surašysiu, kuri in-built Django operacija kviečiama kiekvienu atveju.

```
GET games/ - list()
GET games/id/ - retrieve()
POST games/ - create()
PATCH games/id/ - partial_upate()
PUT games/id/ - update()
DELETE games/id/ - destroy()
```

Jei pasižiūresime tikrąjį mūsų žaidimų ViewSet, pamatysime, kad aš perračiau `create()` operaciją pats

```python
class GameViewSet(viewsets.ModelViewSet):
    queryset = Game.objects.all()
    serializer_class = GameSerializer
    permission_classes=[IsAuthenticated&IsCreatorOrReadOnly]
    
    def create(self, request):
        request.data['developer'] = request.user.id
        serializer = GameSerializer(data=request.data, many=False)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
```

Taigi, čia naudojamas ModelViewSet, tai galioja visos prieštai minėtos operacijos, tačiau kūrimo `create()` operaciją perrašiau pats. Padariau taip tam, kad kuriamas žaidimas automatiškai būtų priskiriamas prie kūrėjo, kuris yra prisijungęs ir šiuo metu kuria šį žaidimą.

#### Permissions

Čia ir susipažįstame su `permission_classes`. Visoje sistemoje yra automatiškai naudojamas `IsAuthenticated`, t.y. reikia būti prisijungus atlikti tą veiksmą. Jei nepdaduodamas joks `permission_classes`, `isAuthenticated` vis tiek ten bus.

Kaip matome mūsų žaidimų pavyzdyje, yra naudojamas `permission_classes` `IsAuthenticated&IsCreatorOrReadOnly`. Jei būtų tik `IsCreatorOrReadOnly`, tuomet dingtų `IsAuthenticated`, taigi jei jau naudojame `permission_classes`, reikia vėl nurodyti *default* permission `IsAuthenticated`, kad jo nepradanginti.

`IsCreatorOrReadOnly` yra mano sukurtas permission. Jis leidžia žaidimui būti pakoreguotam tik jo kūrėjo, tačiau ledižia visiems prisijungusiems naudotojams matyti žaidimus. Kaip sukurti savo permissionus čia 

#### Generics

Taip pat yra "abstraktesnių" Generic Views, jei reikia labiau *custom* logikos. Net nelabai suprantu kaip jie veikia, tai čia jau pagelbės internetas ir ChatGPT. Dokumentacija jiems galima rasti [čia](https://www.django-rest-framework.org/api-guide/generic-views/).

#### Override get_queryset

Grįžtame prie ModelViewSet žaidimų pavyzdžio

```python
class GameViewSet(viewsets.ModelViewSet):
    queryset = Game.objects.all()
    serializer_class = GameSerializer
```

Įsivaizduokime, kad norime žaidimų, kurie pigesni už 10 eurų.Galima būtų atfilruoti `queryset` šitaip

```python
class CheapGameViewSet(viewsets.ModelViewSet):
    queryset = Game.objects.filter(price__lt=10)
    serializer_class = GameSerializer
```

Šiuo atveju, `__lt` reiškia *less than* ir grąžins visus žaidimus, kurie yra mažesni už 10 eurų. Dabar įsivaizduokime, kad norime sudetingesnės logikos - norime prisijungusiam kūrėjui grąžinti jo žaidimus automatiškai. Tam galima išvis neturėti `queryset` atributo, o sukurti `get_queryset` funkciją, kuri grąžins objektus.

```python
class DeveloperGameViewSet(viewsets.ModelViewSet):
    serializer_class = GameSerializer

    def get_queryset(self):
        developer = self.request.user.developer
        games = developer.games
        return games.all()
```

### Admin

Galite susikurti administratoriaus paskyrą sistemoje su komanda

```
python manage.py createsuperuser 
```

Ten jums reikės užpildyti tam tikrus laukus. Svarbiausia užpildyti email ir password.

Tuomet nuėję į

```
http://localhost:8000/admin/
```

Pamatysite admin langą. Prisijunkite su naujai sukurta paskyra.

Čia rasite (at the time of writing) `Client`, `Developer` ir `Game` modelius. Paspaudę and bet kurio, galėsite peržiūrėti to modelio įrašus, juos modifikuoti ir netgi sukurti naują.

Jei norite, kad atsirastų jūsų sukurtas modelis, užetenka jį užregistruoti `admin.py` faile.

> admin.py
```python
from django.contrib import admin
from .models.Game import Game
from .models.Client import Client
from .models.Developer import Developer

# Register your models here.

admin.site.register(Game)
admin.site.register(Client)
admin.site.register(Developer)
```

Tai patogus būdas greit kažką pakeisti ar pridėti naujos informacijos testavimui.

### Supabase

Jei norite tiesiogines prieigos prie duomenų bazės, galiu ją suteikti. Kiek suprantu, turite susikurti [Supabase](https://supabase.com/) paskyrą ir pasakyti man savo e-mail. Tuomet jus pridėsiu.
