<?php
/**
 * Bioluce Modern UI — Dolibarr Module Descriptor
 * Provides a modernized Bioluce visual theme with rounded corners, crisp SVG icons,
 * and Discord-style draggable/reorderable module groups & dashboard widgets.
 */

include_once DOL_DOCUMENT_ROOT.'/core/modules/DolibarrModules.class.php';

class modBioluceUI extends DolibarrModules
{
	/**
	 * Constructor.
	 *
	 * @param DoliDB $db Database handler
	 */
	public function __construct($db)
	{
		global $conf;

		$this->db = $db;
		$this->numero = 505100;
		$this->rights_class = 'bioluceui';
		$this->family = 'interface';
		$this->module_position = '90';
		$this->name = preg_replace('/^mod/i', '', get_class($this));
		$this->description = 'Modernized Bioluce workspace UI with Discord-style draggable modules, rounded corners, and crisp SVG icons.';
		$this->descriptionlong = 'Reimagines the Dolibarr navigation and interface with a Discord-inspired movable module dock, collapsible custom groups, drag-and-drop dashboard widgets, rounded cards, and clean Bioluce styling.';
		$this->editor_name = 'Bioluce Tech Incorporated';
		$this->editor_url = 'https://bioluce.local';
		$this->version = '1.0.0';
		$this->const_name = 'MAIN_MODULE_'.strtoupper($this->name);
		$this->picto = 'fa-layer-group';

		$this->module_parts = array(
			'css' => array('/bioluceui/css/bioluceui.css.php'),
			'js' => array('/bioluceui/js/bioluceui.js.php'),
		);

		$this->dirs = array();
		$this->config_page_url = array();
		$this->hidden = false;
		$this->depends = array();
		$this->requiredby = array();
		$this->conflictwith = array();
		$this->phpmin = array(7, 4);
		$this->need_dolibarr_version = array(18, 0);
		$this->langfiles = array();
		$this->const = array();
		$this->tabs = array();
		$this->dictionaries = array();
		$this->boxes = array();
		$this->rights = array();
		$this->menu = array();
	}

	/**
	 * Enable module.
	 *
	 * @param string $options Options
	 * @return int 1 if OK, 0 if KO
	 */
	public function init($options = '')
	{
		$sql = array();
		return $this->_init($sql, $options);
	}

	/**
	 * Disable module.
	 *
	 * @param string $options Options
	 * @return int 1 if OK, 0 if KO
	 */
	public function remove($options = '')
	{
		$sql = array();
		return $this->_remove($sql, $options);
	}
}
