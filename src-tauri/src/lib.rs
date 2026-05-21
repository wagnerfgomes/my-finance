use tauri_plugin_sql::{Migration, MigrationKind};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {

    let migrations = vec![
        Migration{
            version: 1,
            description:"cria os models",
            sql: include_str!("../migrations/0001_create_models.sql"),
            kind: MigrationKind::Up
        },
        Migration{
            version: 2,
            description:"cria o admin",
            sql: include_str!("../migrations/002_create_adimin.sql"),
            kind: MigrationKind::Up
        },
    ];

    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::new().add_migrations("sqlite:db.db", migrations).build())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
