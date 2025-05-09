# Silkė 3

Projektas yra React + Django (su Django Rest Framework extension).

Gide dažnai bus minimas CMD naudojimas. Aišku galima naudoti savo kompiuterio CMD, tačiau patartina naudoti VSCode *integrated terminal* veiksmams su projektu.

# Pasiruošimas

Kad pradėti pradėjimą, reikia pasiruošti tam tikras technologijas:

## Python
[Python parsisiuntimą rasite čia](https://www.python.org/downloads/). Jei esate anksčiau naudoję Python, įsitikinkite, kad jūsų Python versija yra 3.10 arba didesnė. Pasitikrinti galite įvedę `python` komandą į CMD. Gausite tokį rezultatą:
```
Python 3.13.3 (tags/v3.13.3:6280bb5) [MSC v.1943 64 bit (AMD64)] on win32
Type "help", "copyright", "credits" or "license" for more information.
>>>
```

Pirmoje eilutėje matosi, kad Python versija yra 3.13.3.

## Node
[Node parsisiuntimą rasite čia](https://nodejs.org/en/download). Jį jau turbut turite iš praeitų projektų.

## Postgresql
[Postgresql parsisiuntimą rasite čia](https://www.enterprisedb.com/downloads/postgres-postgresql-downloads). Šiame projekte naudosime Postgresql. Taip yra todėl, nes vietoje Microsoft Azure duomenų bazės, šįkart naudojame [Supabase](https://supabase.com/), o jie naudoja Postgresql.

Nebepamenu tiksliai, bet instaliuojant Postgresql gale jums siūlys atidaryti 'extension manager' ar kažką tokio, kad instaliuoti daugiau įskiepių. Tai nebūtina ir mums tokių nereikia šiame projekte.

Tas faktas, kad naudojame Postgresql, o ne MySQL (kaip per modulius) ar SQL Server (Silke 2), nieko nepakeis, kadangi šiame darbe nereikės rašyti SQL - viską už mus atliks Django.

# Projektas

Kad nusiklonuoti projektą, turite būti pridėti prie jo. Per CMD nuėję į norimą aplanką, nusikonuojame projektą įrašydami šią komandą:

```
git clone https://github.com/EggsDuty/Silke3.git
```

Įėję į naujai sukurtą aplanką esame mūsų projekte. Dabar reikia atskirai paruošti React ir Django dalis darbui.

## React

Ši dalis nesunki. Tereikia įeiti į `client` aplanką ir ten irašyti komandą `npm i`. React paruoštas darbui.

## Django

Čia šiek tiek sunkiau, bet vis tiek nesunku.

React naudoja package.json, kad nurodyti kokias bibliotekas naudoja projektas. Galima turėti du atskirus React projektus su visiškai skirtingomis bibliotekomis. 

Python šitaip neveikia. Instaliavus Python biblioteką, ji yra instaliuojama visame jūsų kompiuteryje. Tai gali sukelti problemų, jei skirtingiems projektams trukdytų bibliotekos arba išvis prireiktų skirtingų versijų tos pačios bibliotekos.

Jei esate anksčiau naudoję python, galite pasižiūrėti instaliuotas bibliotekas savo kompiuteryje įvedę `pip list`.

Šiai problemai išspręsti reikia panaudoti *python virtual environment*. Tai leidžia turėti atskiras bibliotekas nuo viso likusio kompiuterio. Rezultatas bus panašus į React su savo package.json.

<hr/>

Pirmiausiai įeiname į `server` aplanką. Čia įvedame komandą
```
python -m venv env
```

Tas paskutinis `env` yra *virutal environment* pavadinimas ir galėtų būti bet koks.

Tuomet reikia įsijungti *virtual environment*. Tai galima padaryti įvedus komandą
```
env/Scripts/activate
```

Jei netyčia esate ant linux, komanda yra kitokia
```
env/bin/activate
```

Priekyje jūsų CMD linijos turi atsirasti `(env)`. Tai reiškia, jog dabar naudojate šį *virtual environment*.

Jei turėjote bibliotekų savo kompiuteryje, dabar įvedus `pip list` pamatysite, jog atrodo, kad nebeturite jų. Tačiau išjungę *virtual environment* tiesiog įvedus `deactivate` ir vėl įvedus `pip list` jos grįžo.

Įsitikiname, jog matome priekyje savo linijos `(env)` ir įvedame komandą
```
pip install -r requirements.txt
```

Tai instaliuos visas reikiamas biblotekas.

> [!CAUTION]
> Jei jums prireiks naujų bibliotekų, jas instaliavę būtinai panaudokite komandą (kol esate `server` aplanke)
> ```
> pip freeze > requirements.txt
> ```
> Tai išsaugos instaliuotą biblioteką į failą. Kai papushinsite jį, kiti irgi galės parsisiųsti naujas bibliotekas su prieštai minėta komanda.

Paskutinis žingsnis yra įsikelti `.env` failą į `server` aplanką, kuri turėjau jums atsiųsti.

# Paleidimas

Sveikinu paruošus projektą darbui.

Jį pasileisti galime kaip anąkart panaudoję VSCode komandą.

Spaudžiame `CTRL+SHIFT+P`, susirandame `Tasks: Run Task` ir tuomet `runDevelopment`. Tai paleis frontend ir backend.

Patikrinti ar projektas veikia galime nuėję į

```
http://localhost:5173/login/
```
Ten matysime mūsų prisijungimo puslapį. Nuėję į

```
http://localhost:8000/
```

Čia matysime Django puslapį, kur jums rašys, kad esate neprisijungęs.

<hr/>

Šiame projekte turbut dažnai norėsis atskirai pasilesti frontend arba backend.

## Frontend

```
cd client
npm run dev
```

## Backend

```
cd server
env/Scripts/activate
python manage.py runserver
```