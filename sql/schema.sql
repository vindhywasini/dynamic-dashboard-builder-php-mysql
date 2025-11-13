-- D:\xampp\htdocs\dashboard-builder-php\sql\schema.sql

CREATE DATABASE IF NOT EXISTS dashboard_builder;
USE dashboard_builder;

CREATE TABLE IF NOT EXISTS layouts (
    id INT PRIMARY KEY,
    layout_json JSON
);

