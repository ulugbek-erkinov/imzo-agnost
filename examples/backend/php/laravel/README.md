# Laravel drop-in

Files to add to any Laravel 11+ app. They use the framework-neutral
[`../src/EimzoServer.php`](../src/EimzoServer.php).

| File | Goes to |
| --- | --- |
| `app/Http/Controllers/EimzoController.php` | same path |
| `app/Providers/EimzoServiceProvider.php` | same path, then add it to `bootstrap/providers.php` (it also loads the routes) |
| `config/eimzo.php` | same path (`IMZO_SERVER_URL`, `IMZO_HOST` in `.env`) |
| `routes/eimzo.php` | same path (loaded outside the `web` group: no session, no CSRF) |
| `../src/EimzoServer.php` | `eimzo/EimzoServer.php`, with `"ImzoKit\\Example\\": "eimzo/"` in composer autoload |

`./install.sh` does exactly these steps in a fresh Laravel app (`.app/`); CI runs it and the
example contract test against it:

```sh
./install.sh
cd .app && IMZO_SERVER_URL=http://127.0.0.1:8080 IMZO_HOST=localhost php artisan serve
```
