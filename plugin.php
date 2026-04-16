<?php
/**
 * Plugin Name: Simulateur SCPI BPCE
 * Description: Bloc Gutenberg – Simulateur d'investissement SCPI aux couleurs BPCE
 * Version:     1.0.0
 * Requires at least: 6.2
 * Requires PHP:      8.0
 * Author:      BPCE
 * Text Domain: simulateur-scpi-bpce
 */

defined( 'ABSPATH' ) || exit;

function simulateur_scpi_bpce_init(): void {
    register_block_type( __DIR__ . '/build' );
}
add_action( 'init', 'simulateur_scpi_bpce_init' );
